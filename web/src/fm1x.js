/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 editor, FM-1 extended build (tools/mkeditor.py --fm1x): what the Tracker page and the DX7 hint need from the SMK-37 build.
 * Only EN / FR / ES here; the other languages are empty tables so tracker.js can add its words to them. */
for (const l of ['de', 'it', 'pt', 'ru', 'zh', 'ja']) T[l] = T[l] || {};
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
