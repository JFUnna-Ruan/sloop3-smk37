/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 editors: the ARRANGER page. The song as a DAW's arrangement: all the tracks at once, a row for each, and blocks along the
 * bars (each block: the pattern that track plays there, with its notes drawn; dim: muted). The keyboard's song gives every track the same
 * song entries (a bar, a pattern for each track, mutes); here each track has its own blocks, and they are written back as entries
 * (the bar lines of all the tracks together). Click a block, then 1-8 sets its pattern, M mutes it; double-click splits it; drag a block's
 * right edge to resize; Delete joins it to the one before; the last edge sets the song's length. Nothing goes to the keyboard until SEND.
 * The notes come from the project now on the keyboard (timeline.js's reader); the song's export as MIDI is timeline.js's. */
const ARR_T = {
  en: { arrUndo: 'UNDO', arrRedo: 'REDO', arrCopy: 'COPY', arrPaste: 'PASTE', arrDupe: 'DUPLICATE', arrIns: 'INSERT', arrRem: 'REMOVE', arrNb: 'Bars', arrPasted: 'Pasted at bar {n}.', arrSecB: 'SECTION', arrSecT: 'Section', arrSecN: 'Name', arrSecD: 'DELETE SECTION', arrSecH: 'Click a section label to name it; drag its right edge to resize.', arrSecP: ['Intro','Verse','Chorus','Bridge','Outro'],  grpPlay: 'Play', grpMake: 'Compose', grpSounds: 'Sounds', grpProj: 'Project', tab_arr: 'Arranger', arrHelp: 'The song with all the tracks at once. Click a block, then 1-8 picks its pattern, M mutes it, Delete joins it to the one before; double-click splits a block at the bar; drag a block\'s right edge to resize it (the last one sets the song\'s length). Nothing goes to the keyboard until SEND TO THE KEYBOARD. Drag a block by its middle to move it (Alt: copy).',
    arrRead: 'READ FROM THE KEYBOARD', arrSend: 'SEND TO THE KEYBOARD', arrZoom: 'Zoom', arrMore: '+4 BARS', arrStart: 'START A SONG', arrBars: '{n} bars', arrNone: 'No song on the keyboard yet: START A SONG puts the patterns of each track in 4 bars.', arrSel: '{t} · bars {a}-{b}',
    arrPat: 'Pattern', arrMute: 'MUTE', arrSplit: 'SPLIT', arrDel: 'JOIN TO THE PREVIOUS', arrOpen: 'OPEN IN THE SEQUENCER', arrSent: 'Song sent: {n} entries, {b} bars.', arrMany: 'Too many bar changes for the keyboard ({n}; 96 at most): join some blocks.', arrDirty: 'Not sent yet', arrNeed: 'Connect the keyboard to see its song as an arrangement.', arrPick: 'Click a block to edit it.' },
  fr: { arrUndo: 'ANNULER', arrRedo: 'RÉTABLIR', arrCopy: 'COPIER', arrPaste: 'COLLER', arrDupe: 'DUPLIQUER', arrIns: 'INSÉRER', arrRem: 'SUPPRIMER', arrNb: 'Mesures', arrPasted: 'Collé à la mesure {n}.', arrSecB: 'SECTION', arrSecT: 'Section', arrSecN: 'Nom', arrSecD: 'SUPPRIMER LA SECTION', arrSecH: 'Clique une étiquette de section pour la nommer ; tire son bord droit pour la redimensionner.', arrSecP: ['Intro','Couplet','Refrain','Pont','Outro'],  grpPlay: 'Jouer', grpMake: 'Composer', grpSounds: 'Sons', grpProj: 'Projet', tab_arr: 'Arrangeur', arrHelp: 'Le morceau avec toutes les pistes à la fois. Clique un bloc, puis 1-8 choisit son pattern, M le met en sourdine, Suppr le joint au précédent ; double-clic coupe un bloc à la mesure ; tire le bord droit d\'un bloc pour le redimensionner (le dernier fixe la longueur du morceau). Rien ne part vers le clavier avant ENVOYER AU CLAVIER. Tire un bloc par le milieu pour le déplacer (Alt : copier).',
    arrRead: 'LIRE DU CLAVIER', arrSend: 'ENVOYER AU CLAVIER', arrZoom: 'Zoom', arrMore: '+4 MESURES', arrStart: 'COMMENCER UN MORCEAU', arrBars: '{n} mesures', arrNone: 'Pas encore de morceau sur le clavier : COMMENCER UN MORCEAU met les patterns de chaque piste sur 4 mesures.', arrSel: '{t} · mesures {a}-{b}',
    arrPat: 'Pattern', arrMute: 'SOURDINE', arrSplit: 'COUPER', arrDel: 'JOINDRE AU PRÉCÉDENT', arrOpen: 'OUVRIR DANS LE SÉQUENCEUR', arrSent: 'Morceau envoyé : {n} entrées, {b} mesures.', arrMany: 'Trop de changements de mesure pour le clavier ({n} ; 96 au plus) : joins des blocs.', arrDirty: 'Pas encore envoyé', arrNeed: 'Connecte le clavier pour voir son morceau en arrangement.', arrPick: 'Clique un bloc pour le modifier.' },
  es: { arrUndo: 'DESHACER', arrRedo: 'REHACER', arrCopy: 'COPIAR', arrPaste: 'PEGAR', arrDupe: 'DUPLICAR', arrIns: 'INSERTAR', arrRem: 'QUITAR', arrNb: 'Compases', arrPasted: 'Pegado en el compás {n}.', arrSecB: 'SECCIÓN', arrSecT: 'Sección', arrSecN: 'Nombre', arrSecD: 'BORRAR SECCIÓN', arrSecH: 'Haz clic en una etiqueta de sección para nombrarla; arrastra su borde derecho para cambiar su largo.', arrSecP: ['Intro','Estrofa','Estribillo','Puente','Final'],  grpPlay: 'Tocar', grpMake: 'Componer', grpSounds: 'Sonidos', grpProj: 'Proyecto', tab_arr: 'Arreglo', arrHelp: 'La canción con todas las pistas a la vez. Haz clic en un bloque, luego 1-8 elige su patrón, M lo silencia, Supr lo une al anterior; doble clic parte un bloque en el compás; arrastra el borde derecho de un bloque para cambiar su largo (el último fija el largo de la canción). Nada va al teclado hasta MANDAR AL TECLADO. Arrastra un bloque por el medio para moverlo (Alt: copiar).',
    arrRead: 'LEER DEL TECLADO', arrSend: 'MANDAR AL TECLADO', arrZoom: 'Zoom', arrMore: '+4 COMPASES', arrStart: 'EMPEZAR UNA CANCIÓN', arrBars: '{n} compases', arrNone: 'Aún no hay canción en el teclado: EMPEZAR UNA CANCIÓN pone los patrones de cada pista en 4 compases.', arrSel: '{t} · compases {a}-{b}',
    arrPat: 'Patrón', arrMute: 'SILENCIAR', arrSplit: 'PARTIR', arrDel: 'UNIR AL ANTERIOR', arrOpen: 'ABRIR EN EL SECUENCIADOR', arrSent: 'Canción enviada: {n} entradas, {b} compases.', arrMany: 'Demasiados cambios de compás para el teclado ({n}; 96 como máximo): une algunos bloques.', arrDirty: 'Sin mandar aún', arrNeed: 'Conecta el teclado para ver su canción como arreglo.', arrPick: 'Haz clic en un bloque para editarlo.' },
  de: { arrUndo: 'RÜCKGÄNGIG', arrRedo: 'WIEDERHOLEN', arrCopy: 'KOPIEREN', arrPaste: 'EINFÜGEN', arrDupe: 'DUPLIZIEREN', arrIns: 'TAKTE EINFÜGEN', arrRem: 'TAKTE ENTFERNEN', arrNb: 'Takte', arrPasted: 'Eingefügt bei Takt {n}.', arrSecB: 'ABSCHNITT', arrSecT: 'Abschnitt', arrSecN: 'Name', arrSecD: 'ABSCHNITT LÖSCHEN', arrSecH: 'Abschnittsetikett anklicken, um es zu benennen; den rechten Rand ziehen, um die Länge zu ändern.', arrSecP: ['Intro','Strophe','Refrain','Bridge','Outro'],  grpPlay: 'Spielen', grpMake: 'Komponieren', grpSounds: 'Klänge', grpProj: 'Projekt', tab_arr: 'Arrangement', arrHelp: 'Der Song mit allen Spuren auf einmal. Block anklicken, dann wählt 1-8 sein Pattern, M schaltet ihn stumm, Entf verbindet ihn mit dem vorigen; Doppelklick teilt einen Block am Takt; den rechten Rand eines Blocks ziehen, um ihn zu verlängern (der letzte bestimmt die Songlänge). Nichts geht an die Tastatur, bis AN DIE TASTATUR SENDEN gedrückt wird. Einen Block in der Mitte ziehen, um ihn zu verschieben (Alt: kopieren).',
    arrRead: 'VON DER TASTATUR LESEN', arrSend: 'AN DIE TASTATUR SENDEN', arrZoom: 'Zoom', arrMore: '+4 TAKTE', arrStart: 'SONG BEGINNEN', arrBars: '{n} Takte', arrNone: 'Noch kein Song auf der Tastatur: SONG BEGINNEN legt die Patterns jeder Spur auf 4 Takte.', arrSel: '{t} · Takte {a}-{b}',
    arrPat: 'Pattern', arrMute: 'STUMM', arrSplit: 'TEILEN', arrDel: 'MIT DEM VORIGEN VERBINDEN', arrOpen: 'IM SEQUENCER ÖFFNEN', arrSent: 'Song gesendet: {n} Einträge, {b} Takte.', arrMany: 'Zu viele Taktwechsel für die Tastatur ({n}; höchstens 96): Blöcke verbinden.', arrDirty: 'Noch nicht gesendet', arrNeed: 'Verbinde die Tastatur, um den Song als Arrangement zu sehen.', arrPick: 'Einen Block anklicken, um ihn zu bearbeiten.' },
  it: { arrUndo: 'ANNULLA', arrRedo: 'RIPRISTINA', arrCopy: 'COPIA', arrPaste: 'INCOLLA', arrDupe: 'DUPLICA', arrIns: 'INSERISCI', arrRem: 'RIMUOVI', arrNb: 'Battute', arrPasted: 'Incollato alla battuta {n}.', arrSecB: 'SEZIONE', arrSecT: 'Sezione', arrSecN: 'Nome', arrSecD: 'ELIMINA SEZIONE', arrSecH: "Clicca l'etichetta di una sezione per darle un nome; trascina il bordo destro per ridimensionarla.", arrSecP: ['Intro','Strofa','Ritornello','Ponte','Outro'],  grpPlay: 'Suonare', grpMake: 'Comporre', grpSounds: 'Suoni', grpProj: 'Progetto', tab_arr: 'Arrangiamento', arrHelp: 'Il brano con tutte le tracce insieme. Clicca un blocco, poi 1-8 sceglie il suo pattern, M lo silenzia, Canc lo unisce al precedente; doppio clic divide un blocco alla battuta; trascina il bordo destro di un blocco per ridimensionarlo (l\'ultimo fissa la lunghezza del brano). Nulla va alla tastiera finché non premi INVIA ALLA TASTIERA. Trascina un blocco dal centro per spostarlo (Alt: copia).',
    arrRead: 'LEGGI DALLA TASTIERA', arrSend: 'INVIA ALLA TASTIERA', arrZoom: 'Zoom', arrMore: '+4 BATTUTE', arrStart: 'INIZIA UN BRANO', arrBars: '{n} battute', arrNone: 'Ancora nessun brano sulla tastiera: INIZIA UN BRANO mette i pattern di ogni traccia su 4 battute.', arrSel: '{t} · battute {a}-{b}',
    arrPat: 'Pattern', arrMute: 'MUTO', arrSplit: 'DIVIDI', arrDel: 'UNISCI AL PRECEDENTE', arrOpen: 'APRI NEL SEQUENCER', arrSent: 'Brano inviato: {n} voci, {b} battute.', arrMany: 'Troppi cambi di battuta per la tastiera ({n}; massimo 96): unisci dei blocchi.', arrDirty: 'Non ancora inviato', arrNeed: 'Collega la tastiera per vedere il suo brano come arrangiamento.', arrPick: 'Clicca un blocco per modificarlo.' },
  pt: { arrUndo: 'DESFAZER', arrRedo: 'REFAZER', arrCopy: 'COPIAR', arrPaste: 'COLAR', arrDupe: 'DUPLICAR', arrIns: 'INSERIR', arrRem: 'REMOVER', arrNb: 'Compassos', arrPasted: 'Colado no compasso {n}.', arrSecB: 'SECÇÃO', arrSecT: 'Secção', arrSecN: 'Nome', arrSecD: 'APAGAR SECÇÃO', arrSecH: 'Clica na etiqueta de uma secção para lhe dar nome; arrasta a borda direita para mudar o tamanho.', arrSecP: ['Intro','Estrofe','Refrão','Ponte','Final'],  grpPlay: 'Tocar', grpMake: 'Compor', grpSounds: 'Sons', grpProj: 'Projeto', tab_arr: 'Arranjo', arrHelp: 'A música com todas as pistas de uma vez. Clica num bloco, depois 1-8 escolhe o seu pattern, M silencia-o, Del une-o ao anterior; duplo clique parte um bloco no compasso; arrasta a borda direita de um bloco para mudar o tamanho (o último define a duração da música). Nada vai para o teclado até MANDAR PARA O TECLADO. Arrasta um bloco pelo meio para o mover (Alt: copiar).',
    arrRead: 'LER DO TECLADO', arrSend: 'MANDAR PARA O TECLADO', arrZoom: 'Zoom', arrMore: '+4 COMPASSOS', arrStart: 'COMEÇAR UMA MÚSICA', arrBars: '{n} compassos', arrNone: 'Ainda não há música no teclado: COMEÇAR UMA MÚSICA põe os patterns de cada pista em 4 compassos.', arrSel: '{t} · compassos {a}-{b}',
    arrPat: 'Pattern', arrMute: 'SILENCIAR', arrSplit: 'PARTIR', arrDel: 'UNIR AO ANTERIOR', arrOpen: 'ABRIR NO SEQUENCIADOR', arrSent: 'Música enviada: {n} entradas, {b} compassos.', arrMany: 'Demasiadas mudanças de compasso para o teclado ({n}; 96 no máximo): une alguns blocos.', arrDirty: 'Ainda não enviado', arrNeed: 'Liga o teclado para ver a música como arranjo.', arrPick: 'Clica num bloco para o editar.' },
  ru: { arrUndo: 'ОТМЕНА', arrRedo: 'ВЕРНУТЬ', arrCopy: 'КОПИРОВАТЬ', arrPaste: 'ВСТАВИТЬ', arrDupe: 'ДУБЛИРОВАТЬ', arrIns: 'ВСТАВИТЬ ТАКТЫ', arrRem: 'УБРАТЬ ТАКТЫ', arrNb: 'Такты', arrPasted: 'Вставлено в такт {n}.', arrSecB: 'РАЗДЕЛ', arrSecT: 'Раздел', arrSecN: 'Имя', arrSecD: 'УДАЛИТЬ РАЗДЕЛ', arrSecH: 'Нажмите метку раздела, чтобы назвать его; потяните правый край, чтобы изменить длину.', arrSecP: ['Intro','Куплет','Припев','Бридж','Outro'],  grpPlay: 'Игра', grpMake: 'Сочинение', grpSounds: 'Звуки', grpProj: 'Проект', tab_arr: 'Аранжировка', arrHelp: 'Песня со всеми дорожками сразу. Нажмите блок, затем 1-8 выбирает паттерн, M отключает звук, Del присоединяет к предыдущему; двойной щелчок делит блок по такту; потяните правый край блока, чтобы изменить длину (последний задаёт длину песни). На клавиатуру ничего не уходит, пока вы не нажмёте ОТПРАВИТЬ НА КЛАВИАТУРУ. Потяните блок за середину, чтобы переместить его (Alt: копия).',
    arrRead: 'ПРОЧИТАТЬ С КЛАВИАТУРЫ', arrSend: 'ОТПРАВИТЬ НА КЛАВИАТУРУ', arrZoom: 'Масштаб', arrMore: '+4 ТАКТА', arrStart: 'НАЧАТЬ ПЕСНЮ', arrBars: '{n} тактов', arrNone: 'На клавиатуре ещё нет песни: НАЧАТЬ ПЕСНЮ ставит паттерны каждой дорожки на 4 такта.', arrSel: '{t} · такты {a}-{b}',
    arrPat: 'Паттерн', arrMute: 'ЗВУК ВЫКЛ', arrSplit: 'РАЗДЕЛИТЬ', arrDel: 'ПРИСОЕДИНИТЬ К ПРЕДЫДУЩЕМУ', arrOpen: 'ОТКРЫТЬ В СЕКВЕНСОРЕ', arrSent: 'Песня отправлена: записей {n}, тактов {b}.', arrMany: 'Слишком много смен такта для клавиатуры ({n}; не больше 96): объедините блоки.', arrDirty: 'Ещё не отправлено', arrNeed: 'Подключите клавиатуру, чтобы увидеть песню как аранжировку.', arrPick: 'Нажмите блок, чтобы изменить его.' },
  zh: { arrUndo: '撤销', arrRedo: '重做', arrCopy: '复制', arrPaste: '粘贴', arrDupe: '复制并插入', arrIns: '插入小节', arrRem: '删除小节', arrNb: '小节数', arrPasted: '已粘贴到第 {n} 小节。', arrSecB: '段落', arrSecT: '段落', arrSecN: '名称', arrSecD: '删除段落', arrSecH: '点击段落标签可命名；拖动右边缘调整长度。', arrSecP: ['Intro','主歌','副歌','桥段','Outro'],  grpPlay: '演奏', grpMake: '创作', grpSounds: '声音', grpProj: '项目', tab_arr: '编曲', arrHelp: '同时显示所有轨道的歌曲。点击一个块，然后按 1-8 选择模式，M 静音，Delete 并入前一块；双击在该小节处拆分；拖动块的右边缘调整长度（最后一块决定歌曲长度）。点“发送到键盘”之前不会发送任何内容。拖动块的中间可移动它（按住 Alt：复制）。',
    arrRead: '从键盘读取', arrSend: '发送到键盘', arrZoom: '缩放', arrMore: '+4 小节', arrStart: '开始一首歌', arrBars: '{n} 小节', arrNone: '键盘上还没有歌曲：“开始一首歌”会把各轨道的模式放进 4 小节。', arrSel: '{t} · 第 {a}-{b} 小节',
    arrPat: '模式', arrMute: '静音', arrSplit: '拆分', arrDel: '并入前一块', arrOpen: '在音序器中打开', arrSent: '歌曲已发送：{n} 项，{b} 小节。', arrMany: '小节切换太多，键盘放不下（{n}；最多 96）：请合并一些块。', arrDirty: '尚未发送', arrNeed: '连接键盘后才能以编曲方式查看歌曲。', arrPick: '点击一个块进行编辑。' },
  ja: { arrUndo: '元に戻す', arrRedo: 'やり直し', arrCopy: 'コピー', arrPaste: '貼り付け', arrDupe: '複製', arrIns: '小節を挿入', arrRem: '小節を削除', arrNb: '小節数', arrPasted: '{n} 小節目に貼り付けました。', arrSecB: 'セクション', arrSecT: 'セクション', arrSecN: '名前', arrSecD: 'セクションを削除', arrSecH: 'セクションのラベルをクリックして名前を付け、右端をドラッグで長さを変えます。', arrSecP: ['Intro','Aメロ','サビ','ブリッジ','Outro'],  grpPlay: '演奏', grpMake: '作曲', grpSounds: 'サウンド', grpProj: 'プロジェクト', tab_arr: 'アレンジ', arrHelp: '全トラックを同時に見るソングです。ブロックをクリックして、1-8 でパターン、M でミュート、Delete で前のブロックに結合。ダブルクリックでその小節で分割、ブロックの右端をドラッグで長さ変更（最後のブロックがソングの長さ）。「キーボードに送る」まで何も送られません。ブロックの中央をドラッグで移動（Alt：コピー）。',
    arrRead: 'キーボードから読む', arrSend: 'キーボードに送る', arrZoom: 'ズーム', arrMore: '+4 小節', arrStart: 'ソングを始める', arrBars: '{n} 小節', arrNone: 'キーボードにソングがまだありません。「ソングを始める」で各トラックのパターンを 4 小節に置きます。', arrSel: '{t} · {a}-{b} 小節',
    arrPat: 'パターン', arrMute: 'ミュート', arrSplit: '分割', arrDel: '前に結合', arrOpen: 'シーケンサーで開く', arrSent: 'ソングを送りました：{n} 項目、{b} 小節。', arrMany: '小節の切り替えが多すぎます（{n}、最大 96）：ブロックを結合してください。', arrDirty: '未送信', arrNeed: 'キーボードを接続すると、ソングをアレンジで見られます。', arrPick: 'ブロックをクリックして編集します。' },
};
for (const l in ARR_T) Object.assign(T[l], ARR_T[l]);
const ARR = { ghost: null, hist: [], fut: [], clip: null, cur: null, nIns: 4, secs: [], ssel: -1, hd: null, P: null, clips: [[], [], [], [], []], len: 0, sel: null, px: 26, dirty: false, drag: null, info: null, ph: null, cv: null, sc: null, lab: null, bar: null };
const ARR_HH = 46, ARR_SH = 18, ARR_RH = 64, ARR_SC = ['#5ec878', '#4d9cf0', '#f07050', '#c070e0', '#e0b040'], ARR_COL = ['#4d7cf0', '#4cc36d', '#f0c040', '#f07030', '#b070e0'];
const arrTracks = () => SHOWN.filter(t => t < 5);
function arrFromSong() {                                                /* each track's blocks from the song's entries (a block: the entries in a row with the same pattern and mute) */
  const E = SONG.e.slice().sort((a, b) => a.bar - b.bar); ARR.clips = [[], [], [], [], []]; ARR.len = 0; ARR.sel = null;
  E.forEach((e, i) => {
    const end = i + 1 < E.length ? E[i + 1].bar : Math.max(SONG.len, e.bar + 1); if (end <= e.bar) return;
    ARR.len = Math.max(ARR.len, end);
    for (let t = 0; t < 5; t++) {
      const m = (e.mute >> t) & 1, c = ARR.clips[t], l = c[c.length - 1];
      if (l && l.pat === e.pat[t] && l.mute === m && l.e === e.bar) l.e = end; else c.push({ s: e.bar, e: end, pat: e.pat[t], mute: m });
    }
  });
  ARR.dirty = false;
}
function arrToSong() {                                                  /* the entries from the blocks: a bar line wherever any track's block starts */
  const bs = new Set(); for (let t = 0; t < 5; t++) for (const c of ARR.clips[t]) { bs.add(c.s); bs.add(c.e); }
  const B = [...bs].sort((a, b) => a - b), E = [];
  for (let i = 0; i + 1 < B.length; i++) {
    const b = B[i]; let mute = 0; const pat = [];
    for (let t = 0; t < 5; t++) { const c = ARR.clips[t].find(x => x.s <= b && b < x.e); pat.push(c ? c.pat : 0); if (!c || c.mute) mute |= 1 << t; }
    const l = E[E.length - 1];
    if (l && l.mute === mute && l.pat.every((p, k) => p === pat[k])) continue;
    E.push({ bar: b, mute, pat });
  }
  return { e: E, len: B.length ? B[B.length - 1] : 0 };
}
function arrSecLoad() { try { ARR.secs = JSON.parse(localStorage.getItem('sloop3.secs') || '[]').filter(x => x && x.e > x.s); } catch (e) { ARR.secs = []; } }
function arrSecSave() { try { localStorage.setItem('sloop3.secs', JSON.stringify(ARR.secs)); } catch (e) {} }
const arrSecCol = n => { const P = L('arrSecP'); const i = P.findIndex(x => x.toLowerCase() === (n || '').toLowerCase()); return ARR_SC[(i < 0 ? n.length : i) % 5]; };
function arrSecAdd() {
  arrSnap();
  const end = Math.max(0, ...ARR.secs.map(x => x.e)), P = L('arrSecP'), nm = P[Math.min(ARR.secs.length, P.length - 1)] || L('arrSecT');
  const s0 = end >= ARR.len ? Math.max(0, ARR.len - 4) : end, e0 = Math.min(Math.max(ARR.len, s0 + 1), s0 + 8);
  ARR.secs.push({ s: s0, e: e0, name: nm }); ARR.ssel = ARR.secs.length - 1; arrSecSave(); arrBar(); arrDraw();
}
/* undo: a copy of the blocks, the length and the sections before each change */
const arrState = () => JSON.stringify({ c: ARR.clips, l: ARR.len, s: ARR.secs });
function arrSnap() { ARR.hist.push(arrState()); if (ARR.hist.length > 60) ARR.hist.shift(); ARR.fut = []; }
function arrRestore(j) { const o = JSON.parse(j); ARR.clips = o.c; ARR.len = o.l; ARR.secs = o.s; ARR.sel = null; ARR.ssel = -1; ARR.dirty = true; arrSecSave(); arrBar(); arrDraw(); }
function arrUndo() { if (!ARR.hist.length) return; ARR.fut.push(arrState()); arrRestore(ARR.hist.pop()); }
function arrRedo() { if (!ARR.fut.length) return; ARR.hist.push(arrState()); arrRestore(ARR.fut.pop()); }
function arrCutAt(t, p) { const a = ARR.clips[t], k = a.findIndex(x => x.s < p && p < x.e); if (k >= 0) { a.splice(k + 1, 0, { s: p, e: a[k].e, pat: a[k].pat, mute: a[k].mute }); a[k].e = p; } }
function arrEnsureLen(n) { if (n <= ARR.len) return; for (const a of ARR.clips) if (a.length) a[a.length - 1].e = n; ARR.len = n; }
function arrOverwrite(t, a, b, pieces) {                              /* [a,b) of one track becomes the pieces (absolute bars) */
  arrEnsureLen(b); arrCutAt(t, a); arrCutAt(t, b);
  ARR.clips[t] = ARR.clips[t].filter(x => x.e <= a || x.s >= b).concat(pieces.map(x => ({ s: x.s, e: x.e, pat: x.pat, mute: x.mute }))).sort((x, y) => x.s - y.s); arrTidy(t);
}
function arrInsertBars(p, n) {                                        /* n silent bars at p, everything after moves later */
  p = Math.min(p, ARR.len);
  for (let t = 0; t < 5; t++) {
    arrCutAt(t, p); const a = ARR.clips[t]; if (!a.length) continue;
    const prev = a.filter(x => x.e <= p).pop() || a.find(x => x.s >= p);
    for (const x of a) if (x.s >= p) { x.s += n; x.e += n; }
    a.push({ s: p, e: p + n, pat: prev.pat, mute: 1 }); a.sort((x, y) => x.s - y.s); arrTidy(t);
  }
  for (const x of ARR.secs) { if (x.s >= p) { x.s += n; x.e += n; } else if (x.e > p) x.e += n; }
  ARR.len += n;
}
function arrRemoveBars(a, b) {                                        /* [a,b) leaves every track, what follows comes earlier */
  const d = b - a; if (d <= 0 || d >= ARR.len) return false;
  for (let t = 0; t < 5; t++) {
    const out = []; for (const x of ARR.clips[t]) {
      if (x.s < a) out.push({ s: x.s, e: Math.min(x.e, a), pat: x.pat, mute: x.mute });
      if (x.e > b) out.push({ s: Math.max(x.s, b) - d, e: x.e - d, pat: x.pat, mute: x.mute });
    } ARR.clips[t] = out.filter(x => x.e > x.s); arrTidy(t);
  }
  ARR.secs = ARR.secs.map(x => { const f = v => v <= a ? v : v >= b ? v - d : a; return { s: f(x.s), e: f(x.e), name: x.name }; }).filter(x => x.e > x.s);
  ARR.len -= d; return true;
}
function arrCopy() {
  const x = ARR.secs[ARR.ssel], c = arrBlock();
  if (x && !c) { ARR.clip = { n: x.e - x.s, tr: {} }; for (let t = 0; t < 5; t++) ARR.clip.tr[t] = ARR.clips[t].filter(y => y.e > x.s && y.s < x.e).map(y => ({ s: Math.max(y.s, x.s) - x.s, e: Math.min(y.e, x.e) - x.s, pat: y.pat, mute: y.mute })); }
  else if (c) { ARR.clip = { n: c.e - c.s, tr: { [ARR.sel.t]: [{ s: 0, e: c.e - c.s, pat: c.pat, mute: c.mute }] } }; }
  arrBar();
}
function arrPasteAt(p, insert) {
  const C = ARR.clip; if (!C) return; arrSnap();
  if (insert) arrInsertBars(p, C.n); else arrEnsureLen(p + C.n);
  const only = Object.keys(C.tr);
  for (const k of only) { const t = only.length === 1 && ARR.sel ? ARR.sel.t : +k; arrOverwrite(t, p, p + C.n, C.tr[k].map(y => ({ s: y.s + p, e: y.e + p, pat: y.pat, mute: y.mute }))); }
  ARR.cur = p + C.n; arrSecSave(); arrChanged(); log(s3pFmt(L('arrPasted'), { n: p + 1 }), 'ok');
}
function arrPaste() { if (!ARR.clip) return; const c = arrBlock(), x = ARR.secs[ARR.ssel]; arrPasteAt(ARR.cur !== null ? ARR.cur : c ? c.s : x ? x.s : 0, false); }
function arrDupe() {                                                  /* a copy right after, what follows moves later */
  arrCopy(); if (!ARR.clip) return; const c = arrBlock(), x = ARR.secs[ARR.ssel];
  const end = c ? c.e : x ? x.e : null; if (end === null) return;
  if (c) { const t = ARR.sel.t; arrPasteAt(end, true); ARR.sel = { t, k: ARR.clips[t].findIndex(y => y.s <= end && end < y.e) }; arrBar(); arrDraw(); } else { const nm = x.name, n = x.e - x.s; arrPasteAt(end, true); ARR.secs.push({ s: end, e: end + n, name: nm }); ARR.ssel = ARR.secs.length - 1; arrSecSave(); arrBar(); arrDraw(); }
}
function arrInsert() { arrSnap(); arrInsertBars(ARR.cur !== null ? ARR.cur : (arrBlock() ? arrBlock().s : ARR.secs[ARR.ssel] ? ARR.secs[ARR.ssel].s : ARR.len), ARR.nIns); arrSecSave(); arrChanged(); }
function arrRemove() {
  const c = arrBlock(), x = ARR.secs[ARR.ssel], a = c ? c.s : x ? x.s : null, b = c ? c.e : x ? x.e : null; if (a === null) return;
  arrSnap(); if (arrRemoveBars(a, b)) { ARR.sel = null; ARR.ssel = -1; arrSecSave(); arrChanged(); } else ARR.hist.pop();
}
function arrMoveBlock(t, k, ns, copy) {
  const a = ARR.clips[t], c = a[k]; if (!c) return; const n = c.e - c.s, cc = { pat: c.pat, mute: c.mute }; ns = Math.max(0, ns); if (ns === c.s && !copy) return;
  arrSnap();
  if (!copy) { if (a.length < 2) { ARR.hist.pop(); return; } if (k > 0) a[k - 1].e = c.e; else a[1].s = c.s; a.splice(k, 1); arrTidy(t); }
  arrOverwrite(t, ns, ns + n, [{ s: ns, e: ns + n, ...cc }]);
  ARR.sel = { t, k: ARR.clips[t].findIndex(x => x.s <= ns && ns < x.e) }; ARR.cur = ns; arrChanged();
}
function arrMoveSec(i, ns, copy) {
  const x = ARR.secs[i], n = x.e - x.s, s0 = x.s, e0 = x.e; ns = Math.max(0, ns); if (ns === s0 && !copy) return; arrSnap();
  const take = [];
  for (let t = 0; t < 5; t++) take.push(ARR.clips[t].filter(y => y.e > s0 && y.s < e0).map(y => ({ s: Math.max(y.s, s0) - s0, e: Math.min(y.e, e0) - s0, pat: y.pat, mute: y.mute })));
  if (!copy) for (let t = 0; t < 5; t++) {
    const A = ARR.clips[t], pv = A.find(y => y.e === s0 && y.s < s0) || A.find(y => y.s < s0 && y.e >= s0) || A.find(y => y.s >= e0) || A[0];
    if (pv) arrOverwrite(t, s0, e0, [{ s: s0, e: e0, pat: pv.pat, mute: pv.mute }]);
  }
  for (let t = 0; t < 5; t++) arrOverwrite(t, ns, ns + n, take[t].map(y => ({ s: y.s + ns, e: y.e + ns, pat: y.pat, mute: y.mute })));
  if (copy) { ARR.secs.push({ s: ns, e: ns + n, name: x.name }); ARR.ssel = ARR.secs.length - 1; } else { x.s = ns; x.e = ns + n; }
  ARR.sel = null; arrSecSave(); arrChanged();
}
function arrTidy(t) {                                                   /* neighbours with the same pattern and mute are one block */
  const c = ARR.clips[t]; for (let k = c.length - 1; k > 0; k--) if (c[k - 1].pat === c[k].pat && c[k - 1].mute === c[k].mute && c[k - 1].e === c[k].s) { c[k - 1].e = c[k].e; c.splice(k, 1); }
}
const arrBlock = () => ARR.sel ? ARR.clips[ARR.sel.t][ARR.sel.k] : null;
function arrSelect(t, k) { ARR.ssel = -1; ARR.sel = k === null ? null : { t, k }; arrBar(); arrDraw(); }
function arrChanged() { ARR.dirty = true; arrBar(); arrDraw(); }
function arrSetPat(p) { const c = arrBlock(); if (!c) return; arrSnap(); const { t } = ARR.sel, s = c.s; c.pat = p; arrTidy(t); const k = ARR.clips[t].findIndex(x => x.s <= s && s < x.e); ARR.sel = { t, k }; arrChanged(); }
function arrToggleMute() { const c = arrBlock(); if (!c) return; arrSnap(); const { t } = ARR.sel, s = c.s; c.mute ^= 1; arrTidy(t); ARR.sel = { t, k: ARR.clips[t].findIndex(x => x.s <= s && s < x.e) }; arrChanged(); }
function arrSplitAt(t, k, b) {
  const c = ARR.clips[t][k]; if (!c || b <= c.s || b >= c.e) return; arrSnap();
  ARR.clips[t].splice(k + 1, 0, { s: b, e: c.e, pat: c.pat, mute: c.mute }); c.e = b; ARR.sel = { t, k: k + 1 }; arrChanged();
}
function arrJoin() {                                                    /* the block becomes part of the one before (the first: of the one after) */
  const c = arrBlock(); if (!c) return; const { t, k } = ARR.sel, a = ARR.clips[t]; if (a.length < 2) return; arrSnap();
  if (k > 0) { a[k - 1].e = c.e; a.splice(k, 1); ARR.sel = { t, k: k - 1 }; } else { a[1].s = c.s; a.splice(0, 1); ARR.sel = { t, k: 0 }; }
  arrChanged();
}
function arrBar() {                                                     /* the bar of what is selected */
  const b = ARR.bar; if (!b) return; b.innerHTML = '';
  const sx = ARR.secs[ARR.ssel];
  if (sx && !arrBlock()) {
    const ni = el('input'); ni.type = 'text'; ni.value = sx.name; ni.maxLength = 24; ni.style.cssText = 'width:150px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:5px'; ni.oninput = () => { sx.name = ni.value; arrSecSave(); arrDraw(); };
    const pr = select(L('arrSecP').map((n, i) => [i, n]), -1, v => { sx.name = L('arrSecP')[+v]; ni.value = sx.name; arrSecSave(); arrDraw(); });
    b.append(el('b', '', L('arrSecT') + ' · ' + (sx.s + 1) + '-' + sx.e + '  '), ni, pr, button(L('arrSecD'), () => { arrSnap(); ARR.secs.splice(ARR.ssel, 1); ARR.ssel = -1; arrSecSave(); arrBar(); arrDraw(); }, 'sm'), el('span', 'dim', ' ' + L('arrSecH')));
    return;
  }
  const c = arrBlock();
  if (!c) { b.appendChild(el('span', 'dim', L('arrPick'))); if (ARR.dirty) b.appendChild(el('b', '', '  ● ' + L('arrDirty'))); return; }
  const { t } = ARR.sel;
  const nm = el('b', '', s3pFmt(L('arrSel'), { t: trkName(t), a: c.s + 1, b: c.e })); nm.style.cssText = 'border-left:4px solid ' + ARR_COL[arrTracks().indexOf(t) % 5] + ';padding-left:6px';
  const ps = select([...Array(8)].map((_, p) => [p, String(p + 1)]), c.pat, v => arrSetPat(+v)); ps.style.width = '56px';
  const mb = button(L('arrMute'), arrToggleMute, 'sm red' + (c.mute ? ' on' : ''));
  b.append(nm, el('span', 'dim', ' ' + L('arrPat')), ps, mb, button(L('arrSplit'), () => arrSplitAt(t, ARR.sel.k, Math.floor((c.s + c.e) / 2)), 'sm'), button(L('arrDel'), arrJoin, 'sm'),
    button(L('arrOpen'), () => { R.t = t; R.pt = c.pat; R.hist = []; R.fut = []; showTab('seq'); }, 'sm'));
  if (ARR.dirty) b.appendChild(el('b', '', '  ● ' + L('arrDirty')));
}
function arrDraw() {
  const cv = ARR.cv; if (!cv) return;
  const TT = arrTracks(), PX = ARR.px, bars = Math.max(ARR.len, 1) + 8, W = Math.ceil(bars * PX) + 2, H = ARR_HH + TT.length * ARR_RH, dpr = window.devicePixelRatio || 1;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.font = '11px sans-serif'; g.textBaseline = 'middle';
  const fg = getComputedStyle(document.body).color || '#ddd';
  g.fillStyle = 'rgba(128,128,128,.10)'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(ARR.len * PX, 0, W - ARR.len * PX, H);                 /* past the end of the song */
  ARR.secs.forEach((x, i) => {
    const x0 = x.s * PX + 1, w = (x.e - x.s) * PX - 2, sel = i === ARR.ssel; g.fillStyle = arrSecCol(x.name); g.globalAlpha = sel ? 1 : .8; g.fillRect(x0, 1, w, ARR_SH - 2); g.globalAlpha = 1;
    g.fillStyle = '#000'; g.save(); g.beginPath(); g.rect(x0, 0, w, ARR_SH); g.clip(); g.font = 'bold 11px sans-serif'; g.fillText(x.name.toUpperCase(), x0 + 5, ARR_SH / 2 + 1); g.restore(); g.font = '11px sans-serif';
    if (sel) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x0, 1, w, ARR_SH - 2); g.lineWidth = 1; }
  });
  const step = PX >= 22 ? 1 : PX >= 12 ? 2 : 4;
  for (let b = 0; b <= bars; b++) {
    const x = b * PX + .5, big = b % 4 === 0; g.strokeStyle = big ? 'rgba(128,128,128,.55)' : 'rgba(128,128,128,.2)'; g.beginPath(); g.moveTo(x, big ? ARR_SH + 2 : ARR_HH - 6); g.lineTo(x, H); g.stroke();
    if (b % (step === 1 ? 4 : 4 * step) === 0 || (step === 1 && b % 4 === 0)) { g.fillStyle = fg; g.globalAlpha = .75; g.fillText(String(b + 1), x + 3, ARR_SH + (ARR_HH - ARR_SH) / 2); g.globalAlpha = 1; }
  }
  TT.forEach((t, ri) => {
    const y0 = ARR_HH + ri * ARR_RH, col = ARR_COL[ri % 5], dv = ARR.P ? ARR.P.div[t] : 2, num = TL_NUM[dv], den = TL_DEN[dv];
    g.strokeStyle = 'rgba(128,128,128,.3)'; g.beginPath(); g.moveTo(0, y0 + .5); g.lineTo(W, y0 + .5); g.stroke();
    ARR.clips[t].forEach((c, k) => {
      const x0 = c.s * PX + 1, w = (c.e - c.s) * PX - 2, pt = ARR.P && ARR.P.pats[t][c.pat], ev = pt ? pt.ev : [], sel = ARR.sel && ARR.sel.t === t && ARR.sel.k === k, a = c.mute ? .38 : 1;
      g.globalAlpha = a; g.fillStyle = col; g.fillRect(x0, y0 + 3, w, 6);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0, y0 + 9, w, ARR_RH - 13); g.globalAlpha = a * (ev.length ? .22 : .08); g.fillStyle = col; g.fillRect(x0, y0 + 9, w, ARR_RH - 13); g.globalAlpha = a;
      if (ev.length) {
        const lo = Math.min(...ev.map(e => e.note)), hi = Math.max(...ev.map(e => e.note)), top = y0 + 16, hh = ARR_RH - 26, pl = pt.steps * 96 * den / num;
        g.save(); g.beginPath(); g.rect(x0, y0 + 9, w, ARR_RH - 13); g.clip(); g.fillStyle = '#fff';
        for (let s = 0; s * pl < (c.e - c.s) * TL_BAR; s++) for (const e of ev) {
          const kx = (s * pl + e.tick * den / num) / TL_BAR * PX; if (kx > w) break;
          const y = t === 3 ? top + hh * (e.note & 15) / 15 : top + hh * (hi === lo ? .5 : 1 - (e.note - lo) / (hi - lo)), l = Math.max(2, Math.min(e.len * den / num / TL_BAR * PX, 40));
          g.globalAlpha = a * .9; g.fillRect(x0 + kx, y - 1, l, 2);
        }
        g.restore();
      }
      g.globalAlpha = c.mute ? .7 : 1; g.fillStyle = fg; if (w > 18) g.fillText('P' + (c.pat + 1) + (c.mute ? ' m' : ''), x0 + 4, y0 + 15);
      g.globalAlpha = 1; if (sel) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x0 + 1, y0 + 3, w - 2, ARR_RH - 6); g.lineWidth = 1; }
    });
  });
  if (ARR.ghost) { const G = ARR.ghost; g.strokeStyle = '#fff'; g.setLineDash([5, 3]); g.lineWidth = 2; if (G.all) g.strokeRect(G.s * PX + 1, 1, G.n * PX - 2, H - 2); else { const ri = TT.indexOf(G.t); g.strokeRect(G.s * PX + 1, ARR_HH + ri * ARR_RH + 3, G.n * PX - 2, ARR_RH - 6); } g.setLineDash([]); g.lineWidth = 1; }
  if (ARR.cur !== null) { g.fillStyle = 'rgba(255,200,0,.9)'; g.fillRect(ARR.cur * PX, ARR_SH, 2, H); }
  const e = ARR.len * PX; g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(e - 1, 0, 3, H);        /* the end of the song */
  arrPlayhead();
}
function arrPlayhead() {
  const p = ARR.ph; if (!p) return; const s = typeof LV !== 'undefined' && LV;
  if (s && s.song && s.playing && $('tab_arr').classList.contains('on')) { p.style.display = 'block'; p.style.left = Math.round(((s.bar || 0) + ((s.beat || 0) / 4)) * ARR.px) + 'px'; p.style.height = ARR.cv.style.height; } else p.style.display = 'none';
}
function arrHit(ev) {
  const r = ARR.cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, TT = arrTracks(), ri = Math.floor((y - ARR_HH) / ARR_RH);
  if (y < ARR_SH) { for (let i = 0; i < ARR.secs.length; i++) if (Math.abs(x - ARR.secs[i].e * ARR.px) <= 5) return { x, y, sec: i, edge: true }; for (let i = 0; i < ARR.secs.length; i++) if (x >= ARR.secs[i].s * ARR.px && x < ARR.secs[i].e * ARR.px) return { x, y, sec: i }; return { x, y, band: true, bar: Math.floor(x / ARR.px) }; }
  if (ri < 0 || ri >= TT.length) return { x, y };
  const t = TT[ri], A = ARR.clips[t];
  for (let k = 0; k < A.length; k++) if (Math.abs(x - A[k].e * ARR.px) <= 5) return { x, y, t, k, edge: true };
  for (let k = 0; k < A.length; k++) if (x >= A[k].s * ARR.px && x < A[k].e * ARR.px) return { x, y, t, k, bar: Math.floor(x / ARR.px) };
  return { x, y, t };
}
function arrEvents(cv) {
  cv.onmousedown = ev => {
    const h = arrHit(ev);
    if (h.sec !== undefined) { ARR.ssel = h.sec; ARR.sel = null; if (h.edge) { arrSnap(); ARR.drag = { sec: h.sec }; } else ARR.drag = { mvs: h.sec, x0: ev.clientX, grab: h.x / ARR.px - ARR.secs[h.sec].s, moved: false }; arrBar(); arrDraw(); ev.preventDefault(); return; }
    if (h.band) { ARR.ssel = -1; ARR.cur = h.bar; arrBar(); arrDraw(); return; }
    if (h.t === undefined) return;
    if (h.edge) { arrSnap(); ARR.drag = { t: h.t, k: h.k }; ARR.sel = { t: h.t, k: h.k }; arrBar(); arrDraw(); ev.preventDefault(); return; }
    if (h.k !== undefined) { ARR.cur = h.bar; arrSelect(h.t, h.k); ARR.drag = { mvb: { t: h.t, k: h.k }, x0: ev.clientX, grab: h.x / ARR.px - ARR.clips[h.t][h.k].s, moved: false }; }
  };
  cv.ondblclick = ev => { const h = arrHit(ev); if (h.k !== undefined && !h.edge) arrSplitAt(h.t, h.k, h.bar); };
  cv.onmousemove = ev => {
    const D = ARR.drag;
    if (D && (D.mvb || D.mvs !== undefined)) {
      if (!D.moved && Math.abs(ev.clientX - D.x0) < 5) return; D.moved = true; const x = arrHit(ev).x, ns = Math.max(0, Math.round(x / ARR.px - D.grab));
      D.ns = ns; ARR.ghost = D.mvb ? { t: D.mvb.t, s: ns, n: ARR.clips[D.mvb.t][D.mvb.k].e - ARR.clips[D.mvb.t][D.mvb.k].s } : { all: 1, s: ns, n: ARR.secs[D.mvs].e - ARR.secs[D.mvs].s };
      ARR.cv.style.cursor = 'grabbing'; arrDraw(); return;
    }
    if (ARR.drag && ARR.drag.sec !== undefined) {
      const x = ARR.secs[ARR.drag.sec], nx = ARR.secs[ARR.drag.sec + 1], b = Math.round(arrHit(ev).x / ARR.px), v = Math.min(Math.max(b, x.s + 1), nx && nx.s >= x.s ? nx.s : 9999);
      if (v !== x.e) { x.e = v; arrSecSave(); arrDraw(); } return;
    }
    if (ARR.drag) {
      const { t, k } = ARR.drag, A = ARR.clips[t], b = Math.round(arrHit(ev).x / ARR.px), last = k === A.length - 1;
      if (last) {                                                       /* the song's end: every track's last block follows */
        const mn = Math.max(...ARR.clips.map(c => c.length ? c[c.length - 1].s + 1 : 1)), v = Math.min(Math.max(b, mn), 9999);
        if (v !== ARR.len) { for (const c of ARR.clips) if (c.length) c[c.length - 1].e = v; ARR.len = v; ARR.dirty = true; arrDraw(); }
      } else {
        const v = Math.min(Math.max(b, A[k].s + 1), A[k + 1].e - 1);
        if (v !== A[k].e) { A[k].e = v; A[k + 1].s = v; ARR.dirty = true; arrDraw(); }
      }
      return;
    }
    const h = arrHit(ev); cv.style.cursor = h.edge ? 'col-resize' : h.k !== undefined || h.sec !== undefined ? 'pointer' : 'default';
  };
  const up = ev => {
    const D = ARR.drag; ARR.drag = null; const had = ARR.ghost; ARR.ghost = null;
    if (D && D.moved && D.ns !== undefined) { const cp = ev && ev.altKey; if (D.mvb) arrMoveBlock(D.mvb.t, D.mvb.k, D.ns, cp); else arrMoveSec(D.mvs, D.ns, cp); return; }
    if (D || had) { arrBar(); arrDraw(); }
  };
  cv.onmouseup = up; cv.onmouseleave = up;
}
document.addEventListener('keydown', ev => {
  if (typeof tab === 'undefined' || tab !== 'arr' || /^(INPUT|SELECT|TEXTAREA)$/.test((ev.target || {}).tagName || '')) return;
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey) { const k = ev.key.toLowerCase(); if (k === 'z') { ev.shiftKey ? arrRedo() : arrUndo(); ev.preventDefault(); } else if (k === 'y') { arrRedo(); ev.preventDefault(); } else if (k === 'c') { arrCopy(); ev.preventDefault(); } else if (k === 'v') { arrPaste(); ev.preventDefault(); } return; }
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (ev.key === 'z' || ev.key === 'Z' || ev.key === 'y' || ev.key === 'c' || ev.key === 'v') return;
  const c = arrBlock(); if (!c) return;
  if (ev.key >= '1' && ev.key <= '8') { arrSetPat(+ev.key - 1); ev.preventDefault(); }
  else if (ev.key === 'm' || ev.key === 'M') { arrToggleMute(); ev.preventDefault(); }
  else if (ev.key === 'Delete' || ev.key === 'Backspace') { arrJoin(); ev.preventDefault(); }
  else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { const A = ARR.clips[ARR.sel.t], k = ARR.sel.k + (ev.key === 'ArrowRight' ? 1 : -1); if (A[k]) arrSelect(ARR.sel.t, k); ev.preventDefault(); }
  else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
    const TT = arrTracks(), ri = TT.indexOf(ARR.sel.t) + (ev.key === 'ArrowDown' ? 1 : -1), t2 = TT[ri];
    if (t2 !== undefined) { const k = ARR.clips[t2].findIndex(x => x.s <= c.s && c.s < x.e); if (k >= 0) arrSelect(t2, k); } ev.preventDefault();
  }
});
async function arrSend() {
  try {
    const S = arrToSong(); if (S.e.length > 96) { log(s3pFmt(L('arrMany'), { n: S.e.length }), 'bad'); return; }
    SONG.e = S.e; SONG.len = S.len; await songSend(); await songRead(); arrFromSong();
    log(s3pFmt(L('arrSent'), { n: SONG.e.length, b: SONG.len }), 'ok'); arrBar(); arrDraw();
  } catch (e) { fail(e); }
}
arrSecLoad();
async function arrLoad() {                                              /* the song and the patterns' notes, from the keyboard */
  if (!info) return;
  try {
    await songRead(); ARR.P = tlRead(await fileRead(2, 0)); arrFromSong(); ARR.hist = []; ARR.fut = []; ARR.cur = null; drawArr(true);
  } catch (e) { fail(e); }
}
function arrStart() {                                                   /* no song yet: 4 bars with the patterns each track plays now */
  const cur = ARR.P ? ARR.P.cur : [0, 0, 0, 0, 0];
  ARR.clips = cur.map(p => [{ s: 0, e: 4, pat: p < 8 ? p : 0, mute: 0 }]); ARR.len = 4; ARR.dirty = true; ARR.sel = null; drawArr(true);
}
function drawArr(keep) {
  const P = $('tab_arr'); P.innerHTML = '';
  if (!info) { card(P, L('tab_arr'), L('arrNeed')); return; }
  const c = card(P, L('tab_arr'), '', L('arrHelp'), 'wide');
  const r = el('div', 'tools');
  const sb = button(L('arrSend'), arrSend, 'pri'); const zm = el('input'); zm.type = 'range'; zm.min = 10; zm.max = 70; zm.value = ARR.px; zm.style.width = '110px'; zm.oninput = () => { ARR.px = +zm.value; arrDraw(); };
  r.append(button(L('arrRead'), arrLoad), sb, el('span', 'dim', L('arrZoom')), zm,
    button(L('arrSecB'), arrSecAdd, 'sm'),
    button(L('arrMore'), () => { arrSnap(); for (const a of ARR.clips) if (a.length) a[a.length - 1].e += 4; ARR.len += 4; arrChanged(); }, 'sm'));
  if (ARR.P) r.appendChild(button(L('tlMidi'), () => { const S = arrToSong(); tlExport(Object.assign({}, ARR.P, { ent: S.e, len: S.len, secs: ARR.secs })); }, 'sm'));
  c.appendChild(r);
  const r2 = el('div', 'tools'); r2.style.marginTop = '6px';
  const ni = el('input'); ni.type = 'number'; ni.min = 1; ni.max = 64; ni.value = ARR.nIns; ni.style.cssText = 'width:56px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:5px'; ni.onchange = () => { ARR.nIns = Math.max(1, Math.min(64, +ni.value || 4)); };
  r2.append(button(L('arrUndo'), arrUndo, 'sm'), button(L('arrRedo'), arrRedo, 'sm'), button(L('arrCopy'), arrCopy, 'sm'), button(L('arrPaste'), arrPaste, 'sm'), button(L('arrDupe'), arrDupe, 'sm'),
    button(L('arrIns'), arrInsert, 'sm'), el('span', 'dim', L('arrNb')), ni, button(L('arrRem'), arrRemove, 'sm')); c.appendChild(r2);
  ARR.bar = el('div', 'tools'); ARR.bar.style.cssText = 'margin:6px 0;min-height:30px;align-items:center'; c.appendChild(ARR.bar);
  if (!ARR.len) { c.appendChild(el('div', 'dim', L('arrNone'))); c.appendChild(button(L('arrStart'), arrStart, 'pri')); ARR.cv = null; return; }
  const box = el('div'); box.style.cssText = 'display:flex;gap:8px;align-items:stretch;max-width:100%';
  const lab = el('div'); lab.style.cssText = 'flex:0 0 190px;font-size:12px'; ARR.hd = [];
  const top = el('div', 'dim', s3pFmt(L('arrBars'), { n: ARR.len })); top.style.cssText = 'height:' + ARR_HH + 'px;line-height:' + ARR_HH + 'px;padding:0 8px'; lab.appendChild(top);
  arrTracks().forEach((t, ri) => {
    const d = el('div'); d.style.cssText = 'height:' + ARR_RH + 'px;box-sizing:border-box;padding:4px 8px;border-left:4px solid ' + ARR_COL[ri % 5] + ';border-top:1px solid rgba(128,128,128,.3);overflow:hidden';
    const nm = el('div', '', (ri + 1) + ' ' + trkName(t)); nm.style.cssText = 'font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    const m = button('m', () => act(4, t, 6, LV && LV.t[t].mute ? 0 : 1), 'sm red', 'mute'), so = button('s', () => act(4, t, 7, LV && LV.t[t].solo ? 0 : 1), 'sm grn', 'solo');
    const lv = el('input'); lv.type = 'range'; lv.min = 0; lv.max = 127; lv.value = 100; lv.style.cssText = 'width:80px;vertical-align:middle'; lv.oninput = () => soon('arl' + t, () => act(4, t, 0, +lv.value));
    lv.ondblclick = () => { lv.value = 100; act(4, t, 0, 100); };
    const row = el('div'); row.style.cssText = 'display:flex;gap:4px;align-items:center;margin-top:4px'; row.append(m, so, lv);
    d.append(nm, row); lab.appendChild(d); ARR.hd.push({ t, m, so, lv });
  });
  const sc = el('div'); sc.style.cssText = 'overflow-x:auto;flex:1 1 auto;min-width:0;position:relative'; ARR.cv = el('canvas'); ARR.cv.style.display = 'block'; sc.appendChild(ARR.cv);
  ARR.ph = el('div'); ARR.ph.style.cssText = 'position:absolute;top:0;width:2px;background:#ff5050;pointer-events:none;display:none'; sc.appendChild(ARR.ph);
  box.append(lab, sc); c.appendChild(box); arrEvents(ARR.cv); arrBar(); arrDraw();
}
liveHooks.push(st => {
  arrPlayhead(); if (!ARR.hd || !st || !st.t) return;
  for (const h of ARR.hd) { const tk = st.t[h.t]; if (!tk) continue; h.m.classList.toggle('on', !!tk.mute); h.so.classList.toggle('on', !!tk.solo); if (document.activeElement !== h.lv) h.lv.value = tk.level; }
});
