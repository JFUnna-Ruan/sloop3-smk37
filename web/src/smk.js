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
