/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 editor, SMK-37 only: the MIDI MAP page. What the SMK-37 sends in DAW mode (GLO > MIDI > MODE, or "<" and ">" held 1.5 s): the channel of the keys,
 * of the controls and of the pads, the CC of each knob (banks A and B), of each fader and of the mod wheel, "<" and ">", and the note of each pad (banks
 * A and B). ED.MIDIMAP: 62 bytes, the keyboard keeps them (with the pad colours) and sends what it holds when asked. The defaults are what it always sent. */
const MM_T = {
  en: { mmDiag: 'Open the diagram in a window', mmSyn: 'SYNTH mode: what each control drives', mmSynK: 'Knobs K1-K8 (bank A)', mmSynF: 'Faders (tracks T1-T5)', mmSynOld: 'The SYNTH controls need Sloop3-Smk37 3.5.7 or later; the rest is sent.', tab_midimap: 'MIDI map', mmTitle: 'MIDI map (DAW mode)', mmHelp: 'What the SMK-37 sends when it is a MIDI controller (GLO > MIDI > MODE: DAW, or "<" and ">" held 1.5 s): channels, the CC of knobs, faders, mod wheel and "<" ">", and the note of each pad. Every change goes to the keyboard at once and it keeps it. In SYNTH mode, below: which sound parameter each knob and fader drives.',
    mmCh: 'Channels', mmKeys: 'Keys', mmCtl: 'Controls', mmPads: 'Pads', mmKnobs: 'Knobs (CC)', mmFad: 'Faders (CC)', mmOth: 'Others (CC)', mmMod: 'Mod wheel', mmBankA: 'Bank A', mmBankB: 'Bank B', mmPadN: 'Pads (note)', mmTop: 'top row', mmBot: 'bottom row',
    mmReset: 'DEFAULTS', mmSent: 'Sent and kept on the keyboard.', mmNeed: 'Connect the keyboard: the changes go to it at once.', mmOld: 'This keyboard does not know the MIDI map: install the latest Sloop3-Smk37.', mmRead: 'READ FROM THE KEYBOARD', mmGot: 'Read from the keyboard.' },
  fr: { mmDiag: 'Ouvrir le schéma dans une fenêtre', mmSyn: 'Mode SYNTH : ce que pilote chaque contrôle', mmSynK: 'Knobs K1-K8 (banque A)', mmSynF: 'Faders (pistes T1-T5)', mmSynOld: 'Les contrôles SYNTH demandent Sloop3-Smk37 3.5.7 ou plus ; le reste est envoyé.', tab_midimap: 'Map MIDI', mmTitle: 'Map MIDI (mode DAW)', mmHelp: 'Ce que le SMK-37 envoie en contrôleur MIDI (GLO > MIDI > MODE : DAW, ou « < » et « > » tenus 1,5 s) : canaux, CC des knobs, faders, molette de modulation et « < » « > », et note de chaque pad. Chaque changement part au clavier aussitôt et il le garde. En mode SYNTH, plus bas : quel paramètre du son pilote chaque knob et fader.',
    mmCh: 'Canaux', mmKeys: 'Touches', mmCtl: 'Contrôles', mmPads: 'Pads', mmKnobs: 'Knobs (CC)', mmFad: 'Faders (CC)', mmOth: 'Autres (CC)', mmMod: 'Molette mod', mmBankA: 'Banque A', mmBankB: 'Banque B', mmPadN: 'Pads (note)', mmTop: 'rangée du haut', mmBot: 'rangée du bas',
    mmReset: 'PAR DÉFAUT', mmSent: 'Envoyé et gardé sur le clavier.', mmNeed: 'Connecte le clavier : les changements partent aussitôt.', mmOld: 'Ce clavier ne connaît pas la map MIDI : installe le dernier Sloop3-Smk37.', mmRead: 'LIRE DU CLAVIER', mmGot: 'Lu depuis le clavier.' },
  es: { mmDiag: 'Abrir el esquema en una ventana', mmSyn: 'Modo SYNTH: lo que gobierna cada control', mmSynK: 'Knobs K1-K8 (banco A)', mmSynF: 'Faders (pistas T1-T5)', mmSynOld: 'Los controles SYNTH piden Sloop3-Smk37 3.5.7 o posterior; lo demás se ha enviado.', tab_midimap: 'Mapa MIDI', mmTitle: 'Mapa MIDI (modo DAW)', mmHelp: 'Lo que manda el SMK-37 cuando es un controlador MIDI (GLO > MIDI > MODE: DAW, o "<" y ">" mantenidos 1,5 s): canales, el CC de knobs, faders, rueda de mod y "<" ">", y la nota de cada pad. Cada cambio va al teclado al instante y lo guarda. En modo SYNTH, más abajo: qué parámetro del sonido gobierna cada knob y fader.',
    mmCh: 'Canales', mmKeys: 'Teclas', mmCtl: 'Controles', mmPads: 'Pads', mmKnobs: 'Knobs (CC)', mmFad: 'Faders (CC)', mmOth: 'Otros (CC)', mmMod: 'Rueda de mod', mmBankA: 'Banco A', mmBankB: 'Banco B', mmPadN: 'Pads (nota)', mmTop: 'fila de arriba', mmBot: 'fila de abajo',
    mmReset: 'POR DEFECTO', mmSent: 'Enviado y guardado en el teclado.', mmNeed: 'Conecta el teclado: los cambios van a él al instante.', mmOld: 'Este teclado no conoce el mapa MIDI: instala el último Sloop3-Smk37.', mmRead: 'LEER DEL TECLADO', mmGot: 'Leído del teclado.' },
  de: { mmDiag: 'Schema in einem Fenster öffnen', mmSyn: 'SYNTH-Modus: was jeder Regler steuert', mmSynK: 'Regler K1-K8 (Bank A)', mmSynF: 'Fader (Spuren T1-T5)', mmSynOld: 'Die SYNTH-Regler brauchen Sloop3-Smk37 3.5.7 oder neuer; der Rest ist gesendet.', tab_midimap: 'MIDI-Map', mmTitle: 'MIDI-Map (DAW-Modus)', mmHelp: 'Was das SMK-37 als MIDI-Controller sendet (GLO > MIDI > MODE: DAW, oder „<“ und „>“ 1,5 s halten): Kanäle, CC von Reglern, Fadern, Modrad und „<“ „>“, und die Note jedes Pads. Jede Änderung geht sofort an die Tastatur, die sie behält. Im SYNTH-Modus, weiter unten: welchen Klangparameter jeder Regler und Fader steuert.',
    mmCh: 'Kanäle', mmKeys: 'Tasten', mmCtl: 'Regler', mmPads: 'Pads', mmKnobs: 'Drehregler (CC)', mmFad: 'Fader (CC)', mmOth: 'Weitere (CC)', mmMod: 'Modrad', mmBankA: 'Bank A', mmBankB: 'Bank B', mmPadN: 'Pads (Note)', mmTop: 'obere Reihe', mmBot: 'untere Reihe',
    mmReset: 'STANDARD', mmSent: 'Gesendet und auf der Tastatur gespeichert.', mmNeed: 'Tastatur verbinden: Änderungen gehen sofort dorthin.', mmOld: 'Diese Tastatur kennt die MIDI-Map nicht: das neueste Sloop3-Smk37 installieren.', mmRead: 'VON DER TASTATUR LESEN', mmGot: 'Von der Tastatur gelesen.' },
  it: { mmDiag: 'Apri lo schema in una finestra', mmSyn: 'Modo SYNTH: cosa governa ogni controllo', mmSynK: 'Knob K1-K8 (banco A)', mmSynF: 'Fader (tracce T1-T5)', mmSynOld: 'I controlli SYNTH richiedono Sloop3-Smk37 3.5.7 o successivo; il resto è inviato.', tab_midimap: 'Mappa MIDI', mmTitle: 'Mappa MIDI (modo DAW)', mmHelp: 'Ciò che l\'SMK-37 invia come controller MIDI (GLO > MIDI > MODE: DAW, o "<" e ">" tenuti 1,5 s): canali, CC di knob, fader, rotella mod e "<" ">", e nota di ogni pad. Ogni modifica va subito alla tastiera, che la conserva. In modo SYNTH, più sotto: quale parametro del suono governa ogni knob e fader.',
    mmCh: 'Canali', mmKeys: 'Tasti', mmCtl: 'Controlli', mmPads: 'Pad', mmKnobs: 'Knob (CC)', mmFad: 'Fader (CC)', mmOth: 'Altri (CC)', mmMod: 'Rotella mod', mmBankA: 'Banco A', mmBankB: 'Banco B', mmPadN: 'Pad (nota)', mmTop: 'fila alta', mmBot: 'fila bassa',
    mmReset: 'PREDEFINITI', mmSent: 'Inviato e conservato sulla tastiera.', mmNeed: 'Collega la tastiera: le modifiche vanno subito a lei.', mmOld: 'Questa tastiera non conosce la mappa MIDI: installa l\'ultimo Sloop3-Smk37.', mmRead: 'LEGGI DALLA TASTIERA', mmGot: 'Letto dalla tastiera.' },
  pt: { mmDiag: 'Abrir o esquema numa janela', mmSyn: 'Modo SYNTH: o que cada controlo comanda', mmSynK: 'Knobs K1-K8 (banco A)', mmSynF: 'Faders (pistas T1-T5)', mmSynOld: 'Os controlos SYNTH pedem Sloop3-Smk37 3.5.7 ou posterior; o resto foi enviado.', tab_midimap: 'Mapa MIDI', mmTitle: 'Mapa MIDI (modo DAW)', mmHelp: 'O que o SMK-37 envia como controlador MIDI (GLO > MIDI > MODE: DAW, ou "<" e ">" mantidos 1,5 s): canais, o CC de knobs, faders, roda de mod e "<" ">", e a nota de cada pad. Cada alteração vai logo para o teclado, que a guarda. No modo SYNTH, mais abaixo: que parâmetro do som cada knob e fader controla.',
    mmCh: 'Canais', mmKeys: 'Teclas', mmCtl: 'Controlos', mmPads: 'Pads', mmKnobs: 'Knobs (CC)', mmFad: 'Faders (CC)', mmOth: 'Outros (CC)', mmMod: 'Roda de mod', mmBankA: 'Banco A', mmBankB: 'Banco B', mmPadN: 'Pads (nota)', mmTop: 'fila de cima', mmBot: 'fila de baixo',
    mmReset: 'PREDEFINIÇÃO', mmSent: 'Enviado e guardado no teclado.', mmNeed: 'Liga o teclado: as alterações vão logo para ele.', mmOld: 'Este teclado não conhece o mapa MIDI: instala o último Sloop3-Smk37.', mmRead: 'LER DO TECLADO', mmGot: 'Lido do teclado.' },
  ru: { mmDiag: 'Открыть схему в окне', mmSyn: 'Режим SYNTH: чем управляет каждый орган', mmSynK: 'Ручки K1-K8 (банк A)', mmSynF: 'Фейдеры (дорожки T1-T5)', mmSynOld: 'Органы SYNTH требуют Sloop3-Smk37 3.5.7 или новее; остальное отправлено.', tab_midimap: 'MIDI-карта', mmTitle: 'MIDI-карта (режим DAW)', mmHelp: 'Что SMK-37 отправляет как MIDI-контроллер (GLO > MIDI > MODE: DAW, или удерживать «<» и «>» 1,5 с): каналы, CC ручек, фейдеров, колеса модуляции и «<» «>», нота каждого пэда. Каждое изменение сразу уходит в клавиатуру, и она его хранит. В режиме SYNTH, ниже: каким параметром звука управляет каждая ручка и фейдер.',
    mmCh: 'Каналы', mmKeys: 'Клавиши', mmCtl: 'Органы', mmPads: 'Пэды', mmKnobs: 'Ручки (CC)', mmFad: 'Фейдеры (CC)', mmOth: 'Прочее (CC)', mmMod: 'Колесо мод.', mmBankA: 'Банк A', mmBankB: 'Банк B', mmPadN: 'Пэды (нота)', mmTop: 'верхний ряд', mmBot: 'нижний ряд',
    mmReset: 'ПО УМОЛЧАНИЮ', mmSent: 'Отправлено и сохранено в клавиатуре.', mmNeed: 'Подключите клавиатуру: изменения сразу уходят в неё.', mmOld: 'Эта клавиатура не знает MIDI-карту: установите последний Sloop3-Smk37.', mmRead: 'ПРОЧИТАТЬ С КЛАВИАТУРЫ', mmGot: 'Прочитано с клавиатуры.' },
  zh: { mmDiag: '在新窗口中打开示意图', mmSyn: 'SYNTH 模式：每个控制器控制什么', mmSynK: '旋钮 K1-K8（A 组）', mmSynF: '推子（轨道 T1-T5）', mmSynOld: 'SYNTH 控制需要 Sloop3-Smk37 3.5.7 或更新版本；其余已发送。', tab_midimap: 'MIDI 映射', mmTitle: 'MIDI 映射（DAW 模式）', mmHelp: 'SMK-37 作为 MIDI 控制器时发送的内容（GLO > MIDI > MODE：DAW，或同时按住“<”和“>”1.5 秒）：通道、旋钮、推子、调制轮和“<”“>”的 CC，以及每个打击垫的音符。每次更改立即发送到键盘，键盘会保存。SYNTH 模式见下方：每个旋钮和推子控制哪个音色参数。',
    mmCh: '通道', mmKeys: '琴键', mmCtl: '控制器', mmPads: '打击垫', mmKnobs: '旋钮 (CC)', mmFad: '推子 (CC)', mmOth: '其他 (CC)', mmMod: '调制轮', mmBankA: 'A 组', mmBankB: 'B 组', mmPadN: '打击垫（音符）', mmTop: '上排', mmBot: '下排',
    mmReset: '恢复默认', mmSent: '已发送并保存在键盘中。', mmNeed: '连接键盘：更改会立即发送。', mmOld: '此键盘不支持 MIDI 映射：请安装最新的 Sloop3-Smk37。', mmRead: '从键盘读取', mmGot: '已从键盘读取。' },
  ja: { mmDiag: '図を別ウィンドウで開く', mmSyn: 'SYNTH モード：各コントロールの操作対象', mmSynK: 'ノブ K1-K8（バンク A）', mmSynF: 'フェーダー（トラック T1-T5）', mmSynOld: 'SYNTH のコントロールには Sloop3-Smk37 3.5.7 以降が必要です。それ以外は送信しました。', tab_midimap: 'MIDI マップ', mmTitle: 'MIDI マップ（DAW モード）', mmHelp: 'SMK-37 が MIDI コントローラーとして送る内容（GLO > MIDI > MODE：DAW、または「<」と「>」を 1.5 秒押し続ける）：チャンネル、ノブ・フェーダー・モジュレーションホイール・「<」「>」の CC、各パッドのノート。変更はすぐにキーボードへ送られ、保存されます。SYNTH モードは下で：各ノブとフェーダーが操作する音色パラメーター。',
    mmCh: 'チャンネル', mmKeys: '鍵盤', mmCtl: 'コントロール', mmPads: 'パッド', mmKnobs: 'ノブ (CC)', mmFad: 'フェーダー (CC)', mmOth: 'その他 (CC)', mmMod: 'モッドホイール', mmBankA: 'バンク A', mmBankB: 'バンク B', mmPadN: 'パッド（ノート）', mmTop: '上段', mmBot: '下段',
    mmReset: '初期値', mmSent: '送信し、キーボードに保存しました。', mmNeed: 'キーボードを接続してください。変更はすぐに送られます。', mmOld: 'このキーボードは MIDI マップに未対応です。最新の Sloop3-Smk37 を入れてください。', mmRead: 'キーボードから読む', mmGot: 'キーボードから読み込みました。' },
};
for (const l in MM_T) Object.assign(T[l], MM_T[l]);
const MM_NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], mmName = n => MM_NN[n % 12] + (Math.floor(n / 12) - 1);
function mmDef() {                                                      /* the same numbers as the firmware's mm_def */
  const m = new Array(74).fill(0); m[0] = 0; m[1] = 0; m[2] = 9;
  for (let i = 0; i < 8; i++) { m[3 + i] = 70 + i; m[11 + i] = 102 + i; }
  for (let i = 0; i < 4; i++) { m[19 + i] = 20 + i; m[23 + i] = 24 + i; }
  for (let q = 0; q < 16; q++) { m[27 + q] = q >= 8 ? 36 + q - 8 : 44 + q; m[43 + q] = m[27 + q] + 16; }
  m[59] = 1; m[60] = 110; m[61] = 111;
  [74, 71, 73, 72, 91, 94, 5, 7, 7, 74, 91, 94].forEach((v, i) => { m[62 + i] = v; }); return m;
}
let MM = (() => { try { const v = JSON.parse(localStorage.getItem('smk.midimap') || 'null'); if (Array.isArray(v) && (v.length === 62 || v.length === 74)) return v.length === 74 ? v : v.concat(mmDef().slice(62)); } catch (e) {} return mmDef(); })();
const mmSave = () => { try { localStorage.setItem('smk.midimap', JSON.stringify(MM)); } catch (e) {} };
let MM_ST = null;
async function mmSend() {                                               /* the whole map to the keyboard; what comes back is what it holds */
  mmSave(); if (!info) return L('mmNeed');
  try { const r = await ask(ED.MIDIMAP, MM); if (r && r.length >= 74) { MM = Array.from(r).slice(0, 74); mmSave(); return L('mmSent'); } if (r && r.length >= 62) { MM = Array.from(r).slice(0, 62).concat(MM.slice(62)); mmSave(); return L('mmSent') + ' ' + L('mmSynOld'); } return L('mmSent'); } catch (e) { return L('mmOld'); }
}
async function mmRead() {                                               /* the keyboard's own, no change made (fewer than 62 bytes: only read) */
  if (!info) return L('mmNeed');
  try { const r = await ask(ED.MIDIMAP, []); if (r && r.length >= 74) { MM = Array.from(r).slice(0, 74); mmSave(); return L('mmGot'); } if (r && r.length >= 62) { MM = Array.from(r).slice(0, 62).concat(mmDef().slice(62)); mmSave(); return L('mmGot') + ' ' + L('mmSynOld'); } return L('mmOld'); } catch (e) { return L('mmOld'); }
}
const MM_CC = [[74, 'CUTOFF / FILTER'], [71, 'RESONANCE'], [73, 'ATTACK'], [72, 'RELEASE'], [75, 'DECAY'], [76, 'LFO RATE'], [1, 'LFO > PITCH'], [5, 'GLIDE'], [7, 'LEVEL'], [10, 'PAN'], [91, 'REVERB'], [93, 'CHORUS'], [94, 'DELAY']];
function mmSel(i) {                                                     /* the parameter MM[i] (a CC) drives in SYNTH mode */
  const items = MM_CC.slice(); if (!items.some(x => x[0] === MM[i])) items.push([MM[i], 'CC ' + MM[i]]);
  const x = select(items.map(([v, n]) => [v, n]), MM[i], async v => { MM[i] = +v; if (MM_ST) MM_ST.textContent = await mmSend(); }); return x;
}
function mmNum(i, lo, hi, w, after) {                                   /* a number input for MM[i] */
  const x = el('input'); x.type = 'number'; x.min = lo; x.max = hi; x.value = lo === 1 ? MM[i] + 1 : MM[i]; x.style.cssText = 'width:' + (w || 62) + 'px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:5px';
  x.onchange = async () => { let v = Math.round(+x.value); if (!isFinite(v)) v = lo; v = Math.min(Math.max(v, lo), hi); x.value = v; MM[i] = lo === 1 ? v - 1 : v; if (after) after(); if (MM_ST) MM_ST.textContent = await mmSend(); };
  return x;
}
function mmDiagram() {                                                  /* the keyboard in DAW mode with the numbers of the map as it is now (an SVG) */
  const NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], nm = n => NN[n % 12] + (Math.floor(n / 12) - 1);
  const G = '#7ee07a', O = '#ffa23a', INK = '#e8edf4', DIM = '#9aa6b6', ORG = '#f26a1b', m = MM, o = [];
  const a = x => o.push(x), T = (x, y, sz, f, t, an, w) => a('<text x="' + x + '" y="' + y + '" font-size="' + sz + '" fill="' + f + '"' + (an ? ' text-anchor="' + an + '"' : '') + (w ? ' font-weight="700"' : '') + '>' + t + '</text>');
  a('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 718" font-family="Helvetica,Arial,sans-serif"><rect width="1080" height="718" fill="#161b23"/>');
  T(30, 30, 21, INK, 'SLOOP 3 on the SMK-37: DAW controller mode', 0, 1);
  T(30, 50, 11.5, DIM, 'Your MIDI map as the keyboard has it now. Hold &lt; and &gt; for 1.5 s: DAW mode on or off.');
  a('<rect x="735" y="18" width="12" height="12" rx="3" fill="' + G + '"/>'); T(753, 28, 12, INK, 'Bank A (first set)');
  a('<rect x="870" y="18" width="12" height="12" rx="3" fill="' + O + '"/>'); T(888, 28, 12, INK, 'Bank B (after bank button)');
  T(1050, 50, 9.5, DIM, 'Pads and keys show the MIDI note number; knobs and faders show the CC number', 'end');
  a('<rect x="30" y="68" width="1020" height="410" rx="22" fill="#3b424e" stroke="#555e6c" stroke-width="2"/>');
  [[58, 'PITCH', 140], [100, 'MOD', 120]].forEach(([x, t, y0]) => { T(x + 17, 100, 9, DIM, t, 'middle'); a('<rect x="' + x + '" y="108" width="34" height="108" rx="7" fill="#222831"/><rect x="' + (x + 4) + '" y="' + y0 + '" width="26" height="40" rx="6" fill="' + ORG + '"/>'); });
  T(117, 232, 10, G, 'CC ' + m[59], 'middle'); T(75, 232, 9, DIM, 'BEND', 'middle');
  a('<rect x="165" y="90" width="90" height="85" rx="6" fill="#0d1117" stroke="#606a79" stroke-width="1.5"/>'); T(210, 130, 10, INK, 'SCREEN', 'middle'); T(210, 145, 8, DIM, 'DAW mode', 'middle');
  ['KNOB BANK', 'FADER BANK', '&lt; CC ' + m[60], '&gt; CC ' + m[61], 'OCT -', 'OCT +'].forEach((t, i) => { const x = 168 + (i % 2) * 49, y = 186 + Math.floor(i / 2) * 22; a('<rect x="' + x + '" y="' + y + '" width="46" height="18" rx="4" fill="#cfd5dd"/>'); T(x + 23, y + 12, 6.3, '#222', t, 'middle', 1); });
  a('<path d="M62 276V248l16 22z" fill="' + ORG + '"/><path d="M60 278h22l-4 5H64z" fill="' + INK + '"/>'); T(90, 262, 13, INK, 'SLOOP <tspan fill="' + ORG + '">3</tspan>', 0, 1); T(90, 274, 7.5, DIM, 'M-VAVE SMK-37');
  for (let i = 0; i < 8; i++) {
    const x = (311 + i * 61.5).toFixed(1);
    T(x, 82, 9, INK, 'K' + (i + 1), 'middle'); a('<circle cx="' + x + '" cy="106" r="17" fill="' + ORG + '" stroke="#7a3a10" stroke-width="2"/><line x1="' + x + '" y1="106" x2="' + (+x + 5) + '" y2="94" stroke="#2a1200" stroke-width="2.5" stroke-linecap="round"/>');
    T(x, 133, 11, G, m[3 + i], 'middle', 1); T(x, 146, 11, O, m[11 + i], 'middle', 1);
  }
  for (let q = 0; q < 16; q++) {
    const col = q % 8, x = 283 + col * 61.5, y = q < 8 ? 160 : 216, A = m[27 + q], B = m[43 + q];
    a('<rect x="' + x.toFixed(1) + '" y="' + y + '" width="57" height="50" rx="6" fill="#2b3340" stroke="#566072"/>'); T((x + 28.5).toFixed(1), y + 10, 7, DIM, 'PAD ' + (q + 1), 'middle');
    T((x + 6).toFixed(1), y + 25, 12, G, A, 0, 1); T((x + 51).toFixed(1), y + 25, 8, G, nm(A), 'end'); T((x + 6).toFixed(1), y + 42, 12, O, B, 0, 1); T((x + 51).toFixed(1), y + 42, 8, O, nm(B), 'end');
  }
  for (let i = 0; i < 4; i++) {
    const x = 812 + i * 66;
    T(x, 82, 9, INK, 'FADER ' + (i + 1), 'middle'); T(x, 97, 11, G, 'CC ' + m[19 + i], 'middle', 1);
    a('<rect x="' + (x - 3) + '" y="104" width="6" height="62" rx="3" fill="#1a1f27"/><rect x="' + (x - 14) + '" y="' + (118 + (i % 2) * 14) + '" width="28" height="15" rx="4" fill="' + ORG + '"/>'); T(x, 182, 11, O, 'CC ' + m[23 + i], 'middle', 1);
  }
  a('<rect x="795" y="200" width="230" height="56" rx="6" fill="#343a45"/>');
  [['ARP', 118], ['NOTE REP', 119], ['SCALE', 85], ['CHORD', 86], ['GLOBE', 0], ['BT', 88], ['PATCH', 0], ['PARA', 114], ['FX', 113], ['SEQ', 112], ['SEQ PLAY', 115], ['SEQ REC', 117]].forEach(([t, c], i) => {
    const x = 799 + (i % 6) * 37.5, y = 204 + Math.floor(i / 6) * 26;
    a('<rect x="' + x + '" y="' + y + '" width="35" height="23" rx="3" fill="#4a5361"/>'); T(x + 17.5, y + 9, 5.6, INK, t, 'middle'); T(x + 17.5, y + 19, 8.5, c ? G : DIM, c ? 'CC ' + c : 'menu', 'middle', 1);
  });
  T(910, 268, 8, DIM, 'buttons: CC 127 when pressed, 0 when let go', 'middle');
  T(58, 296, 8, DIM, '37 KEYS, C3 (48) TO C6 (84) AT THE NORMAL OCTAVE');
  const kx0 = 58, nw = 22, kw = (1022 - kx0) / nw, wn = [0, 2, 4, 5, 7, 9, 11];
  for (let i = 0; i < nw; i++) { const n = 48 + 12 * Math.floor(i / 7) + wn[i % 7], cx = (kx0 + i * kw + (kw - 1.5) / 2).toFixed(1);
    a('<rect x="' + (kx0 + i * kw).toFixed(1) + '" y="302" width="' + (kw - 1.5).toFixed(1) + '" height="165" rx="3" fill="#f1f1ec"/>'); T(cx, 440, 10.5, '#222', n, 'middle', 1); T(cx, 455, 8, '#666', nm(n), 'middle'); }
  for (let i = 0; i < nw - 1; i++) { const pos = i % 7; if ([0, 1, 3, 4, 5].includes(pos)) { const n = 48 + 12 * Math.floor(i / 7) + wn[pos] + 1, cx = +(kx0 + (i + 1) * kw - 0.8).toFixed(1);
    a('<rect x="' + (cx - kw * 0.3).toFixed(1) + '" y="302" width="' + (kw * 0.6).toFixed(1) + '" height="102" rx="3" fill="' + ORG + '"/>'); T(cx, 372, 10.5, '#fff', n, 'middle', 1); T(cx, 386, 7.5, '#fff', nm(n), 'middle'); } }
  const c1 = m[0] + 1, c2 = m[1] + 1, c3 = m[2] + 1;
  T(30, 505, 12, G, 'Channels: keys ' + c1 + ', knobs, faders, MOD and &lt; &gt; ' + c2 + ', pads ' + c3 + '.', 0, 1);
  T(30, 525, 11, INK, 'KNOB BANK switches the knobs A / B. FADER BANK switches the faders A / B. Both together switch the pads A / B.');
  T(30, 543, 11, INK, 'OCT - / + shift the keys by 12 notes. The pads send pressure as channel aftertouch on the pads channel.');
  T(30, 561, 11, INK, 'Note names: C3 = 48 (some DAWs call middle C, 60, C4 and others C3).');
  T(30, 579, 11, INK, 'Change the numbers in this page, or on the keyboard in GLO &gt; DAW MAP. SYNTH mode has its own controls (cutoff, resonance, attack, release...).');
  T(30, 708, 8, DIM, 'Sloop3-Smk37. Unofficial, at your own risk. SLOOP 3 is GPL-3.0; the SMK-37 is a product of M-VAVE.');
  a('</svg>'); return o.join('');
}
function mmPng(cb) {                                                    /* the diagram as a standard PNG picture */
  const i = new Image();
  i.onload = () => { const c = document.createElement('canvas'); c.width = 2160; c.height = 1436; const x = c.getContext('2d'); x.fillStyle = '#161b23'; x.fillRect(0, 0, 2160, 1436); x.drawImage(i, 0, 0, 2160, 1436); c.toBlob(cb, 'image/png'); };
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mmDiagram());
}
function mmOpenDiagram() {                                              /* a picture in a window of its own (a PNG), or downloaded if the browser does not let a window open */
  const name = 'SMK-37 DAW MIDI map', w = window.open('', 'smkmapwin', 'width=1180,height=830');
  mmPng(blob => {
    const u = URL.createObjectURL(blob);
    if (!w) { const a = document.createElement('a'); a.href = u; a.download = name + '.png'; a.click(); return; }
    w.document.open();
    w.document.write('<!doctype html><meta charset="utf-8"><title>' + name + '</title><style>html,body{margin:0;height:100%;background:#161b23}body{display:flex;flex-direction:column}#b{padding:8px}#b a{font:600 13px sans-serif;padding:6px 12px;border-radius:6px;border:1px solid #556;background:#2b3340;color:#e8edf4;text-decoration:none}img{flex:1;min-height:0;object-fit:contain;width:100%}</style><div id="b"><a href="' + u + '" download="' + name + '.png">PNG</a></div><img src="' + u + '">');
    w.document.close();
  });
}
function drawMidiMap() {
  const P = $('tab_midimap'); P.innerHTML = '';
  const c = card(P, L('mmTitle'), '', L('mmHelp'), 'wide'); MM_ST = el('span', 'dim', info ? '' : L('mmNeed'));
  const row = (label, items) => { const r = el('div', 'tools'); r.style.cssText = 'align-items:center;margin:4px 0'; const b = el('b', '', label); b.style.cssText = 'min-width:140px'; r.appendChild(b); for (const [t, x] of items) { const w = el('label'); w.style.cssText = 'display:inline-flex;gap:4px;align-items:center'; w.append(el('span', 'dim', t), x); r.appendChild(w); } return r; };
  c.appendChild(row(L('mmCh'), [[L('mmKeys'), mmNum(0, 1, 16)], [L('mmCtl'), mmNum(1, 1, 16)], [L('mmPads'), mmNum(2, 1, 16)]]));
  for (const bk of [0, 1]) {
    c.appendChild(row(L('mmKnobs') + ' · ' + L(bk ? 'mmBankB' : 'mmBankA'), [...Array(8)].map((_, i) => ['K' + (i + 1), mmNum(3 + bk * 8 + i, 0, 127, 58)])));
  }
  for (const bk of [0, 1]) c.appendChild(row(L('mmFad') + ' · ' + L(bk ? 'mmBankB' : 'mmBankA'), [...Array(4)].map((_, i) => ['F' + (i + 1), mmNum(19 + bk * 4 + i, 0, 127, 58)])));
  c.appendChild(row(L('mmOth'), [[L('mmMod'), mmNum(59, 0, 127, 58)], ['<', mmNum(60, 0, 127, 58)], ['>', mmNum(61, 0, 127, 58)]]));
  { const t = el('div'); t.style.cssText = 'margin:14px 0 2px;font-weight:700'; t.textContent = L('mmSyn'); c.appendChild(t);
    const g = el('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(150px,1fr));gap:6px 10px;max-width:760px;align-items:center';
    for (let i = 0; i < 12; i++) { const w = el('label'); w.style.cssText = 'display:flex;flex-direction:column;gap:2px'; w.append(el('span', 'dim', i < 8 ? 'K' + (i + 1) : 'F' + (i - 7)), mmSel(62 + i)); g.appendChild(w); }
    c.appendChild(g); }
  for (const bk of [0, 1]) {
    const t = el('div'); t.style.cssText = 'margin:10px 0 2px;font-weight:700'; t.textContent = L('mmPadN') + ' · ' + L(bk ? 'mmBankB' : 'mmBankA'); c.appendChild(t);
    const g = el('div'); g.style.cssText = 'display:grid;grid-template-columns:90px repeat(8,minmax(70px,1fr));gap:6px;max-width:760px;align-items:center';
    for (const [lab, base] of [[L('mmTop'), 0], [L('mmBot'), 8]]) {
      g.appendChild(el('span', 'dim', lab));
      for (let i = 0; i < 8; i++) {
        const q = base + i, cell = el('div'), nm = el('div', 'dim', mmName(MM[27 + bk * 16 + q])); nm.style.fontSize = '11px';
        const x = mmNum(27 + bk * 16 + q, 0, 127, 58, () => { nm.textContent = mmName(MM[27 + bk * 16 + q]); }); cell.append(x, nm); g.appendChild(cell);
      }
    }
    c.appendChild(g);
  }
  const r = el('div', 'tools'); r.style.marginTop = '10px';
  r.append(button(L('mmDiag'), mmOpenDiagram, 'sm'), button(L('mmRead'), async () => { MM_ST.textContent = await mmRead(); drawMidiMap(); }, 'sm'), button(L('mmReset'), async () => { MM = mmDef(); const s = await mmSend(); drawMidiMap(); MM_ST.textContent = s; }, 'red sm'), MM_ST); c.appendChild(r);
}
let mmDone = false;                                                     /* at each connection: what the keyboard holds is the truth */
setInterval(async () => { if (info && !mmDone) { mmDone = true; try { await mmRead(); } catch (e) {} } else if (!info) mmDone = false; }, 1500);
