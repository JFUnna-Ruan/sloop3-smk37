/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 - SMK-37 editor only (tools/mkeditor.py --smk37): the kit page's words as the SMK-37 has it: two sample slots
 * (USR1, USR2, about 7 s each, or both as USR1+2 about 15 s); USR3, USR4 and USR3+4 are shown locked. */
words({
  mkHelp: '1. Drop a WAV on a pad, or CHOOSE FILES (or a ZIP): the files go onto the pads by their names (kick, bd, snare, hh, open, crash...; a second kick to KICK 2). Click a wave to hear it. PITCH plays it faster or slower, GAIN turns it down, LENGTH cuts it (a short fade). MATCH LEVELS sets every GAIN so the kit is heard even, then adjust by ear.\n2. Where it goes: USR1+2 (about 15 s over two slots: the editor shares the pads out) or one slot, USR1 or USR2 (about 7 s each). USR3, USR4 and USR3+4 (red) do not exist on the SMK-37. Too long? Shorten the long sounds or press FIT THE SLOT.\n3. Name it, SEND, then THE DRUM TRACK ON IT (on the SMK-37: SOUNDS > YOUR KITS). The closed hat cuts the open one. SAVE AS ZIP keeps the 16 WAVs.',
  mkSure: 'Write the kit in {x} on the SMK-37? What is there now is replaced.', mkOld: 'This keyboard cannot play USR1+2: install the latest Sloop3-Smk37.',
  smkLocked: 'NOT ON THE SMK-37', mkBig: 'two slots, about 15 s', mkOne: 'one slot, about 7 s'
}, {
  mkHelp: '1. Dépose un WAV sur un pad, ou CHOISIR DES FICHIERS (ou un ZIP) : les fichiers vont sur les pads d\'après leur nom (kick, bd, snare, hh, open, crash... ; un 2e kick sur KICK 2). Clique une forme d\'onde pour l\'écouter. PITCH la joue plus vite ou plus lentement, GAIN la baisse, LONGUEUR la coupe (un court fondu). ÉGALISER cale chaque GAIN pour que le kit s\'entende à niveau égal, puis ajuste à l\'oreille.\n2. Destination : USR1+2 (environ 15 s sur deux emplacements : l\'éditeur répartit les pads) ou un emplacement, USR1 ou USR2 (environ 7 s chacun). USR3, USR4 et USR3+4 (en rouge) n\'existent pas sur le SMK-37. Trop long ? Raccourcis les longs sons ou appuie sur AJUSTER À L\'EMPLACEMENT.\n3. Donne un nom, ENVOIE, puis LA PISTE BATTERIE DESSUS (sur le SMK-37 : SOUNDS > YOUR KITS). Le charleston fermé coupe l\'ouvert. ENREGISTRER EN ZIP garde les 16 WAV.',
  mkSure: 'Écrire le kit dans {x} sur le SMK-37 ? Ce qui s\'y trouve est remplacé.', mkOld: 'Ce clavier ne joue pas USR1+2 : installe le dernier Sloop3-Smk37.',
  smkLocked: 'ABSENT DU SMK-37', mkBig: 'deux emplacements, environ 15 s', mkOne: 'un emplacement, environ 7 s'
}, {
  mkHelp: '1. Suelta un WAV en un pad, o ELEGIR ARCHIVOS (o un ZIP): los archivos van a los pads según su nombre (kick, bd, snare, hh, open, crash...; un 2.º kick a KICK 2). Pulsa una onda para oírla. PITCH la toca más rápida o más lenta, GAIN la baja, LONGITUD la corta (un fundido breve). IGUALAR NIVELES ajusta cada GAIN para que el kit suene parejo; luego ajusta de oído.\n2. Destino: USR1+2 (unos 15 s en dos casillas: el editor reparte los pads) o una casilla, USR1 o USR2 (unos 7 s cada una). USR3, USR4 y USR3+4 (en rojo) no existen en el SMK-37. ¿Demasiado largo? Acorta los sonidos largos o pulsa AJUSTAR A LA CASILLA.\n3. Ponle nombre, ENVÍA y luego LA PISTA DE BATERÍA SOBRE ÉL (en el SMK-37: SOUNDS > YOUR KITS). El charles cerrado corta el abierto. GUARDAR COMO ZIP conserva los 16 WAV.',
  mkSure: '¿Escribir el kit en {x} del SMK-37? Lo que hay ahora se reemplaza.', mkOld: 'Este teclado no toca USR1+2: instala el último Sloop3-Smk37.',
  smkLocked: 'NO EXISTE EN EL SMK-37', mkBig: 'dos casillas, unos 15 s', mkOne: 'una casilla, unos 7 s'
});
/* PAD COLOURS (SMK-37): the 16 drum pads' colours in the drum kit mode, sent to the keyboard (ED.PADCOL, kept until power off) and kept here: sent again at each connection */
words({ tab_padcol: 'Pad colours', pcTitle: 'Drum pad colours', pcHelp: 'The colour of each of the 16 drum pads (the drum kit mode of the SMK-37). Pick a colour, it goes to the keyboard at once. The keyboard forgets them at power off; this page keeps them and sends them again when it connects. RESET puts the factory colours back.', pcReset: 'Reset', pcSent: 'sent to the keyboard', pcNeed: 'connect the keyboard to send' },
  { tab_padcol: 'Couleurs des pads', pcTitle: 'Couleurs des pads de batterie', pcHelp: 'La couleur de chacun des 16 pads de batterie (le mode kit du SMK-37). Choisis une couleur : elle part au clavier aussitôt. Le clavier les oublie à l\'extinction ; cette page les garde et les renvoie à la connexion. RÉINITIALISER remet les couleurs d\'origine.', pcReset: 'Réinitialiser', pcSent: 'envoyé au clavier', pcNeed: 'connecte le clavier pour envoyer' },
  { tab_padcol: 'Colores de pads', pcTitle: 'Colores de los pads de batería', pcHelp: 'El color de cada uno de los 16 pads de batería (el modo kit del SMK-37). Elige un color y va al teclado al instante. El teclado los olvida al apagarse; esta página los guarda y los envía de nuevo al conectar. RESTABLECER devuelve los colores de fábrica.', pcReset: 'Restablecer', pcSent: 'enviado al teclado', pcNeed: 'conecta el teclado para enviar' });
const PC_DEF = ['#ff2828', '#ff2828', '#ffffff', '#ffffff', '#ffc618', '#ffc618', '#ffc618', '#287cff', '#ffffff', '#287cff', '#287cff', '#ffc618', '#1ecc70', '#ffc618', '#1ecc70', '#aa5aff'];
let PC = (() => { try { const v = JSON.parse(localStorage.getItem('smk.padcol') || 'null'); if (Array.isArray(v) && v.length === 16) return v; } catch (e) {} return PC_DEF.slice(); })();
const pcBytes = () => PC.flatMap(h => { const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16), v = (r >> 3 << 11) | (g >> 2 << 5) | (b >> 3); return [v & 255, v >> 8]; });
async function pcSend() { try { localStorage.setItem('smk.padcol', JSON.stringify(PC)); } catch (e) {} if (!info) return false; try { await ask(ED.PADCOL, pcBytes()); return true; } catch (e) { return false; } }
function drawPadCol() {
  const P = $('tab_padcol'); P.innerHTML = '';
  const c = card(P, L('pcTitle'), '', L('pcHelp'), 'wide'), st = el('span', 'dim', info ? '' : L('pcNeed'));
  const g = el('div', ''); g.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(110px,1fr));gap:8px;max-width:620px';
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  for (const l of order) {
    const b = el('div', 'pgroup'); b.style.borderTop = '3px solid ' + PC[l];
    const i = el('input'); i.type = 'color'; i.value = PC[l]; i.style.cssText = 'width:100%;height:38px;border:0;background:none;cursor:pointer';
    i.oninput = () => { PC[l] = i.value; b.style.borderTopColor = i.value; };
    i.onchange = async () => { PC[l] = i.value; st.textContent = (await pcSend()) ? L('pcSent') : L('pcNeed'); };
    b.append(el('div', 'row'), i); b.firstChild.append(el('b', '', KN[l]), el('span', 'dim', KKEY[l])); b.firstChild.lastChild.style.marginLeft = 'auto';
    g.appendChild(b);
  }
  c.appendChild(g);
  const r = el('div', 'tools'); r.append(button(L('pcReset'), async () => { PC = PC_DEF.slice(); st.textContent = (await pcSend()) ? L('pcSent') : L('pcNeed'); drawPadCol(); }, 'red sm'), st); c.appendChild(r);
}
let pcDone = false;
setInterval(async () => { if (info && !pcDone) { pcDone = true; try { if (localStorage.getItem('smk.padcol')) await pcSend(); } catch (e) {} } else if (!info) pcDone = false; }, 1500);
/* KNOBS AND FADERS (LIVE page, beside the mix): which bank each is in and what each does there, with its value. Needs the firmware that sends the controls
 * block after the pads (ED_LIVE, 16 bytes more); with an older one it shows what each does, without the state. */
words({ kfTitle: 'Knobs and faders', kfHelp: 'K1-K8 are the eight knobs, F1-F4 the four faders. The lit bank is the one the keyboard is in now (KNOB BANK and FADER BANK); click another bank to read what it does. Bank B knobs show the value the editor was told (3 a click, back to 64 at RESET); the faders show their position. Needs the latest firmware to follow the keyboard.', kfKnobs: 'KNOBS', kfFaders: 'FADERS', kfOld: 'Update the firmware to follow the keyboard live.', kfTrk: 'TRACK', kfDrums: 'DRUMS' },
  { kfTitle: 'Knobs et faders', kfHelp: 'K1-K8 sont les huit knobs, F1-F4 les quatre faders. Le banc allumé est celui du clavier en ce moment (KNOB BANK et FADER BANK) ; clique un autre banc pour lire ce qu\'il fait. Les knobs du banc B montrent la valeur connue de l\'éditeur (3 par cran, 64 au RESET) ; les faders, leur position. Il faut le dernier firmware pour suivre le clavier.', kfKnobs: 'KNOBS', kfFaders: 'FADERS', kfOld: 'Mets à jour le firmware pour suivre le clavier en direct.', kfTrk: 'PISTE', kfDrums: 'BATTERIE' },
  { kfTitle: 'Knobs y faders', kfHelp: 'K1-K8 son los ocho knobs, F1-F4 los cuatro faders. El banco encendido es el del teclado ahora (KNOB BANK y FADER BANK); pulsa otro banco para leer lo que hace. Los knobs del banco B muestran el valor que conoce el editor (3 por clic, 64 tras RESET); los faders, su posición. Hace falta el último firmware para seguir el teclado.', kfKnobs: 'KNOBS', kfFaders: 'FADERS', kfOld: 'Actualiza el firmware para seguir el teclado en directo.', kfTrk: 'PISTA', kfDrums: 'BATERÍA' });
Object.assign(T.pt, { kfTitle: 'Knobs e faders', kfHelp: 'K1-K8 são os oito knobs, F1-F4 os quatro faders. O banco aceso é o do teclado agora (KNOB BANK e FADER BANK); clique em outro banco para ler o que ele faz. Os knobs do banco B mostram o valor que o editor conhece (3 por clique, 64 após o RESET); os faders, a posição. É preciso o firmware mais recente para acompanhar o teclado.', kfOld: 'Atualize o firmware para acompanhar o teclado ao vivo.', kfTrk: 'FAIXA', kfDrums: 'BATERIA' });
Object.assign(T.de, { kfTitle: 'Knobs und Fader', kfHelp: 'K1-K8 sind die acht Knobs, F1-F4 die vier Fader. Die leuchtende Bank ist die aktuelle des Keyboards (KNOB BANK und FADER BANK); klicke eine andere Bank, um zu lesen, was sie tut. Die Knobs der Bank B zeigen den dem Editor bekannten Wert (3 pro Raste, 64 nach RESET); die Fader ihre Position. Für die Live-Anzeige braucht es die neueste Firmware.', kfOld: 'Firmware aktualisieren, um das Keyboard live zu verfolgen.', kfTrk: 'SPUR', kfDrums: 'DRUMS' });
Object.assign(T.it, { kfTitle: 'Knob e fader', kfHelp: 'K1-K8 sono gli otto knob, F1-F4 i quattro fader. Il banco acceso è quello della tastiera ora (KNOB BANK e FADER BANK); clicca un altro banco per leggere cosa fa. I knob del banco B mostrano il valore noto all\'editor (3 a scatto, 64 dopo RESET); i fader, la loro posizione. Serve l\'ultimo firmware per seguire la tastiera.', kfOld: 'Aggiorna il firmware per seguire la tastiera in diretta.', kfTrk: 'TRACCIA', kfDrums: 'BATTERIA' });
Object.assign(T.ru, { kfTitle: 'Ручки и фейдеры', kfHelp: 'K1-K8 — восемь ручек, F1-F4 — четыре фейдера. Подсвеченный банк — тот, в котором сейчас клавиатура (KNOB BANK и FADER BANK); нажмите другой банк, чтобы прочитать, что он делает. Ручки банка B показывают значение, известное редактору (3 за щелчок, 64 после RESET); фейдеры — своё положение. Для слежения нужна последняя прошивка.', kfOld: 'Обновите прошивку, чтобы следить за клавиатурой вживую.', kfTrk: 'ДОРОЖКА', kfDrums: 'БАРАБАНЫ' });
Object.assign(T.zh, { kfTitle: '旋钮和推子', kfHelp: 'K1-K8 是八个旋钮，F1-F4 是四个推子。亮着的组是键盘现在所在的组（KNOB BANK 和 FADER BANK）；点另一组可查看它的作用。B 组旋钮显示编辑器所知的值（每格 3，RESET 后为 64）；推子显示它们的位置。需要最新固件才能跟随键盘。', kfOld: '更新固件后才能实时跟随键盘。', kfTrk: '音轨', kfDrums: '鼓' });
Object.assign(T.ja, { kfTitle: 'ノブとフェーダー', kfHelp: 'K1-K8 は 8 つのノブ、F1-F4 は 4 本のフェーダーです。点灯しているバンクが、いまキーボードのいるバンクです（KNOB BANK と FADER BANK）。ほかのバンクをクリックすると、その働きが読めます。バンク B のノブはエディターが知っている値（1 クリック 3、RESET で 64）、フェーダーは位置を示します。キーボードに追従するには最新のファームウェアが必要です。', kfOld: 'キーボードにライブで追従するにはファームウェアを更新してください。', kfTrk: 'トラック', kfDrums: 'ドラム' });
const KF_A = [['VOLUME', 'K1'], ['TEMPO · PAGES', 'K2'], ['TRACK', 'K3'], ['SOUND', 'K4'], ['DIAL 1', 'K5'], ['DIAL 2', 'K6'], ['DIAL 3', 'K7'], ['DIAL 4', 'K8']];
const KF_B = ['CUTOFF', 'RESONANCE', 'ATTACK', 'RELEASE', 'REVERB', 'DELAY', 'GLIDE', 'LEVEL'];
const KF_F = ['LEVEL', 'FILTER', 'REVERB', 'DELAY'], KF_E = ['ATTACK', 'DECAY', 'SUSTAIN', 'RELEASE'], KF_FB = ['G', 'T1', 'T2', 'T3', 'T4', 'T5', 'EQ'], KF_Q = ['LOW', 'MID', 'HIGH', 'MASTER'];   /* G: the track shown's envelope; T1..T5: level, filter, reverb, delay of that track */
function smkLiveCard(mixCard) {
  mixCard.classList.remove('wide'); mixCard.style.minWidth = '0';
  const row = el('div', 'kfrow'), c = card(el('div'), L('kfTitle'), '', L('kfHelp'));
  c.classList.add('kfcard'); row.append(mixCard, c);
  const kt = el('div', 'kfhead'), kg = el('div', 'kfknobs'), ft = el('div', 'kfhead'), fg = el('div', 'kffad'), note = el('div', 'dim');
  c.append(kt, kg, ft, fg, note);
  let viewK = null, viewF = null, last = null;     /* a bank clicked to be read (the keyboard's own bank when null) */
  const tiles = (g, n) => { g.innerHTML = ''; return Array.from({ length: n }, () => { const t = el('div', 'kft'); t.append(el('b'), el('span'), el('i')); t.lastChild.append(el('u')); g.appendChild(t); return t; }); };
  const kT = tiles(kg, 8), fT = tiles(fg, 4);
  const set = (t, id, fn, val, pct, on) => { t.children[0].textContent = id + (val ? ' · ' + val : ''); t.children[1].textContent = fn; t.children[2].firstChild.style.width = (pct < 0 ? 0 : pct) + '%'; t.title = val; t.classList.toggle('on', !!on); t.dataset.v = val; };
  const head = (box, labels, active, cur, pick) => { box.innerHTML = ''; labels.forEach((n, i) => { const b = el('button', 'kfb' + (i === cur ? ' sel' : '') + (i === active ? ' act' : ''), n); b.onclick = () => pick(i); box.appendChild(b); }); };
  const draw = st => {
    last = st; const x = st && st.sx;
    const kb = viewK !== null ? viewK : x ? x.kbank : 0, fb = viewF !== null ? viewF : x ? x.fbank : 0;
    head(kt, ['A', 'B'].map(n => L('kfKnobs') + ' ' + n), x ? x.kbank : -1, kb, i => { viewK = i === (x ? x.kbank : 0) ? null : i; draw(last); });
    head(ft, KF_FB.map(n => L('kfFaders') + ' ' + n), x ? x.fbank : -1, fb, i => { viewF = i === (x ? x.fbank : 0) ? null : i; draw(last); });
    for (let i = 0; i < 8; i++) {
      const live = x && kb === x.kbank;
      if (kb === 0) { const v = !st ? '' : i === 1 ? Math.round(st.bpm) + ' BPM' : i === 2 ? L('kfTrk') + ' ' + (st.trk + 1) : i === 0 && st.master !== 255 ? '' + st.master : '';
        set(kT[i], KF_A[i][1], KF_A[i][0], v, i === 0 && st && st.master !== 255 ? st.master / 126 * 100 : 0, live); }
      else set(kT[i], 'K' + (i + 1), KF_B[i], x ? '' + x.kv[i] : '', x ? x.kv[i] / 127 * 100 : 0, live);
    }
    for (let i = 0; i < 4; i++) {
      const v = x ? x.fad[i] : 255, live = x && fb === x.fbank;
      const fn = fb === 6 ? KF_Q[i] : fb > 0 ? KF_F[i] : KF_E[i];
      set(fT[i], 'F' + (i + 1), fn, v === 255 || !x ? '' : '' + v, v === 255 || !x ? 0 : v / 127 * 100, live);
    }
    note.textContent = st && !x ? L('kfOld') : '';
  };
  draw(null); liveHooks.push(st => { if (st) draw(st); });
  return row;
}
/* THE EMULATOR AND THE MANUALS (the top bar): the emulator is Joakim Eriksson's fm1-emu (MIT), which plays this firmware's package from this site; the manuals are the PDFs of this site */
words({ emuBtn: 'Emulator', manBtn: 'Manual' }, { emuBtn: 'Émulateur', manBtn: 'Manuel' }, { emuBtn: 'Emulador', manBtn: 'Manual' });
Object.assign(T.de, { emuBtn: 'Emulator', manBtn: 'Handbuch' }); Object.assign(T.it, { emuBtn: 'Emulatore', manBtn: 'Manuale' }); Object.assign(T.pt, { emuBtn: 'Emulador', manBtn: 'Manual' });
Object.assign(T.ru, { emuBtn: 'Эмулятор', manBtn: 'Руководство' }); Object.assign(T.zh, { emuBtn: '模拟器', manBtn: '手册' }); Object.assign(T.ja, { emuBtn: 'エミュレーター', manBtn: 'マニュアル' });
{
  const SITE = 'https://jfunna-ruan.github.io/sloop3-smk37/', EMU = 'https://joakimeriksson.github.io/fm1-emu/smk37/';
  const emuUrl = embed => EMU + '?package=' + encodeURIComponent(SITE + 'release-assets/Sloop3-Smk37-Elite.fwsc') + '&name=Sloop3-Smk37' + (embed ? '&embed=1' : '');
  const e = $('b_emu'), m = $('b_man');
  if (e) { e.href = emuUrl(false); e.target = '_blank'; e.rel = 'noopener';
    e.onclick = ev => { if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return; ev.preventDefault(); if (!window.open(emuUrl(true), 'sloop3emu', 'popup=yes,width=980,height=780')) window.open(emuUrl(false), '_blank'); }; }   /* (a window of its own; ctrl-click: the whole page in a tab) */
  if (m) m.onchange = () => { const v = m.value; m.value = ''; if (!v) return;
    const a = document.createElement('a'); a.href = SITE + 'manual/pdf/smk37-beatlab-' + v + '.pdf'; a.download = 'smk37-beatlab-' + v + '.pdf'; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); };
}

/* the bug / idea link (the top bar) */
Object.assign(T.en, { bugBtn: "Bug / idea" });
Object.assign(T.es, { bugBtn: "Fallo / idea" });
Object.assign(T.fr, { bugBtn: "Bug / idée" });
Object.assign(T.de, { bugBtn: "Fehler / Idee" });
Object.assign(T.it, { bugBtn: "Bug / idea" });
Object.assign(T.pt, { bugBtn: "Erro / ideia" });
Object.assign(T.ru, { bugBtn: "Ошибка / идея" });
Object.assign(T.zh, { bugBtn: "问题 / 想法" });
Object.assign(T.ja, { bugBtn: "不具合 / 案" });

/* the engine filter of the sound browser */
Object.assign(T.de, { allEng: 'alle Engines' });
Object.assign(T.it, { allEng: 'tutti i motori' });
Object.assign(T.pt, { allEng: 'todos os motores' });
Object.assign(T.ru, { allEng: 'все движки' });
Object.assign(T.zh, { allEng: '所有引擎' });
Object.assign(T.ja, { allEng: 'すべてのエンジン' });

words({ dx7pick: 'Pick DX7 voices (page)' }, { dx7pick: 'Choisir des voix DX7 (page)' }, { dx7pick: 'Elegir voces DX7 (página)' });
Object.assign(T.de, { dx7pick: 'DX7-Stimmen wählen (Seite)' });
Object.assign(T.it, { dx7pick: 'Scegli voci DX7 (pagina)' });
Object.assign(T.pt, { dx7pick: 'Escolher vozes DX7 (página)' });
Object.assign(T.ru, { dx7pick: 'Выбрать голоса DX7 (страница)' });
Object.assign(T.zh, { dx7pick: '挑选 DX7 音色（网页）' });
Object.assign(T.ja, { dx7pick: 'DX7 ボイスを選ぶ（ページ）' });

words({ dx7where: 'Where to find DX7 banks (.syx):', dx7terms: '. The site says its banks are public domain and removes any on request: check the terms.' },
  { dx7where: 'Où trouver des banques DX7 (.syx) :', dx7terms: '. Le site dit que ses banques sont du domaine public et retire celles qu\'on lui demande de retirer : vérifie les conditions.' },
  { dx7where: 'Dónde encontrar bancos DX7 (.syx):', dx7terms: '. El sitio dice que sus bancos son de dominio público y retira los que se le pidan: revisa las condiciones.' });
Object.assign(T.de, { dx7where: 'Wo es DX7-Bänke (.syx) gibt:', dx7terms: '. Die Seite nennt ihre Bänke gemeinfrei und entfernt auf Anfrage jede Bank: lies die Bedingungen.' });
Object.assign(T.it, { dx7where: 'Dove trovare banchi DX7 (.syx):', dx7terms: '. Il sito dice che i suoi banchi sono di pubblico dominio e li rimuove su richiesta: controlla le condizioni.' });
Object.assign(T.pt, { dx7where: 'Onde encontrar bancos DX7 (.syx):', dx7terms: '. O site diz que os seus bancos são de domínio público e remove qualquer um a pedido: confirma as condições.' });
Object.assign(T.ru, { dx7where: 'Где найти банки DX7 (.syx):', dx7terms: '. Сайт называет свои банки общественным достоянием и удаляет любой по запросу: проверьте условия.' });
Object.assign(T.zh, { dx7where: '在哪里找 DX7 音色库（.syx）：', dx7terms: '。该网站称其音色库属于公有领域，并会应请求移除：请先查看其条款。' });
Object.assign(T.ja, { dx7where: 'DX7 バンク（.syx）の入手先：', dx7terms: '。このサイトはバンクをパブリックドメインとしており、要請があれば削除します。利用条件を確認してください。' });
