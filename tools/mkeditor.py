#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
# The web editor in one file: web/src/editor.css, body.html and the scripts, inlined into web/editor.html (a page
# that works opened from the disk, with nothing else). Written for this project.
import os, sys
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'src')
JS = ['core.js', 'live.js', 'sound.js', 'seq.js', 'mixer.js', 'library.js', 'files.js', 'kit.js', 'banks.js', 'main.js']
SMK_PATCH = [
    ("  c.appendChild(r);\n  if (F.file.length) {", "  c.appendChild(r);\n  { const h = el('div', 'dim'); h.style.cssText = 'font-size:12px;margin:4px 0 8px'; const a = el('a', '', 'Bobby DX7'); a.href = 'https://bobbyblues.recup.ch/yamaha_dx7/dx7_patches.html'; a.target = '_blank'; a.rel = 'noopener'; a.style.color = '#6cb6ff'; h.append(L('dx7where') + ' ', a, L('dx7terms')); c.appendChild(h); }\n  if (F.file.length) {"),
    ("r.append(button(L('bread'), async () => { try { await fRead(); drawFm6(); }", "r.append(button(L('dx7pick'), () => window.open('https://jfunna-ruan.github.io/sloop3-smk37/dx7-picker.html?l=' + lang, '_blank', 'noopener')), button(L('bread'), async () => { try { await fRead(); drawFm6(); }"),
    ("['seq', '▦', drawSeq], ", "['seq', '▦', drawSeq], ['tracker', '☷', drawTracker], ['arr', '▭', drawArr], "),
    ("const NEEDS2 = ['live', 'seq',", "const NEEDS2 = ['live', 'seq', 'tracker', 'arr',"),
    ("else if (t === 'seq') rollLoad();", "else if (t === 'seq') rollLoad(); else if (t === 'tracker') trLoad(); else if (t === 'arr') arrLoad();"),
    ("if (t === 'sound') soundLoad();", "if (t === 'sound') { soundLoad(); namesEnsure(); }"),
    ("$('b_lang').textContent = lang === 'en' ? 'FR' : lang === 'fr' ? 'ES' : 'EN';", "$('b_lang').value = lang;"),
    ("$('b_lang').onclick = () => { lang = lang === 'en' ? 'fr' : lang === 'fr' ? 'es' : 'en';", "$('b_lang').onchange = () => { lang = $('b_lang').value; document.documentElement.lang = lang;"),
    ("const T = { en: {}, fr: {}, es: {} };", "const T = { en: {}, fr: {}, es: {}, de: {}, it: {}, ru: {}, zh: {}, ja: {}, pt: {} };"),
    ("const L = k => (T[lang][k] !== undefined ? T[lang][k] : T.en[k] !== undefined ? T.en[k] : k);", "const L0 = k => (T[lang][k] !== undefined ? T[lang][k] : T.en[k] !== undefined ? T.en[k] : k);\nconst L = k => { const v = L0(k); return typeof v === 'string' ? v.replace(/FM-1/g, 'SMK-37') : v; };   /* (the SMK-37 editor: the FM-1's words say SMK-37) */"),
    ("let lang = typeof navigator !== 'undefined' && /^fr/i.test(navigator.language || '') ? 'fr' :", "const LANGS = ['en', 'fr', 'es', 'de', 'it', 'ru', 'zh', 'ja', 'pt'];\nlet lang = (() => { try { const s = localStorage.getItem('sloop3.lang'); if (LANGS.includes(s)) return s; } catch (e) {} const n = (typeof navigator !== 'undefined' && navigator.language || '').slice(0, 2).toLowerCase(); return LANGS.includes(n) ? n : 'en'; })();\nlet lang0 = typeof navigator !== 'undefined' && /^fr/i.test(navigator.language || '') ? 'fr' :"),
    ("LIVE: 15, NOTES2: 16, LOCKS: 17, SONG: 18, HOME: 19, NAMES: 20 };", "LIVE: 15, NOTES2: 16, LOCKS: 17, SONG: 18, HOME: 19, NAMES: 20, PADCOL: 21, MIDIMAP: 22 };"),
    ("['mkkit', '▣', drawMkKit], ", "['mkkit', '▣', drawMkKit], ['padcol', '◈', drawPadCol], ['midimap', '⇄', drawMidiMap], "),
    ("const kN = () => (KD.slots && KD.slots.length ? KD.slots.length : 4);", "const kN = () => 2;"),
    ("const kDest = (d = KD.dest) => (d === KPAIR ?", "const kDest = (d = KD.dest) => (d === 5 ? 'USR3+4' : d === KPAIR ?"),
    ("for (const d of [KPAIR, ...Array.from({ length: kN() }, (_, i) => i)]) {", "for (const d of [0, 1, KPAIR, 2, 3, 5]) {\n    const lock = d === 2 || d === 3 || d === 5;"),
    ("s.onclick = () => { KD.dest = d; drawMkKit(); };", "s.onclick = () => { if (lock) return; KD.dest = d; drawMkKit(); };\n    if (lock) s.style.cssText = 'cursor:not-allowed;border:1px dashed #9aa0ab;background:transparent;opacity:.55';"),
    ("s.append(el('b', '', kDest(d) + ' '), el('span', 'dim', d === KPAIR ? L('mkBig') : L('mkOne')), el('br'), el('span', un.length ? 'warn' : 'dim', un.length ? un.join(' + ') : (KD.slots ? L('emptySlot') : '')));",
     "s.append(el('b', lock ? 'dim' : '', kDest(d) + ' '), el('span', 'dim', lock ? '' : d === KPAIR ? L('mkBig') : L('mkOne')), el('br'), el('span', lock ? 'dim' : un.length ? 'warn' : 'dim', lock ? L('smkLocked') : un.length ? un.join(' + ') : (KD.slots ? L('emptySlot') : '')));"),
    ("if (!confirm(L('sureP'))) return; try { await fileWrite(0, 0, f);", "if (!confirm(L('sureP') + s3pText(f))) return; try { await fileWrite(0, 0, f);"),
    ("d.append(a, b, o); g.appendChild(d);\n  }\n}", "s3pSlot(c, g, d, a, b, o, button(L('prevP'), () => pick((f, nm) => { S3P_LAST = { f, name: nm }; drawProjects(); }, '.s3p'), 'sm'));\n  }\n  if (S3P_LAST) s3pCard(P);\n}"),
    ("c.appendChild(r);\n  const g = el('div', 'slots');", "c.appendChild(r); s3pTop(c);\n  const g = el('div', 'slots');"),
]
def rd(n):
    with open(os.path.join(SRC, n), encoding='utf-8') as f: return f.read()
def main():
    fx = '--fm1x' in sys.argv                         # the FM-1 editor plus the Tracker page (with its score view), the DX7 hint and the connect retry
    smk = '--smk37' in sys.argv                       # SLOOP 3 - SMK-37: its own file, its own title and skin (web/src/editor-smk.css)
    av = [a for a in sys.argv[1:] if a not in ('--smk37', '--fm1x')]
    out = av[0] if av else os.path.join(SRC, '..', 'editor-smk37.html' if smk else 'editor-fm1x.html' if fx else 'editor.html')
    names = JS[:JS.index('banks.js')] + ['smk.js', 'midimap.js', 's3pview.js', 'midi2s3p.js', 'sloop2s3p.js', 'timeline.js', 'arranger.js', 'tracker.js'] + JS[JS.index('banks.js'):] if smk else JS
    if smk: names = names[:names.index('main.js')] + ['lang-de.js', 'lang-it.js', 'lang-ru.js', 'lang-zh.js', 'lang-ja.js', 'lang-pt.js', 'lang-extra.js', 's3pview-lang.js'] + names[names.index('main.js'):]
    if fx:
        names = JS[:JS.index('banks.js')] + ['fm1x.js', 's3pview.js', 'midi2s3p.js', 'sloop2s3p.js', 'timeline.js', 'arranger.js', 'tracker.js'] + JS[JS.index('banks.js'):]
        names = names[:names.index('main.js')] + ['lang-de.js', 'lang-it.js', 'lang-ru.js', 'lang-zh.js', 'lang-ja.js', 'lang-pt.js', 's3pview-lang.js', 'fm1x-post.js'] + names[names.index('main.js'):]
    js = '\n'.join(rd(n).replace('SMK-37', 'FM-1') if (fx and not smk and n.startswith('s3pview')) else rd(n) for n in names)
    js += '\n' + rd('s3-mobile.js')
    if smk: js += '\n' + rd('pwa.js')                  # the editor as an installable app (manifest.webmanifest, sw.js, pwa-*.png next to it)
    if fx:
        for old, new in [SMK_PATCH[i] for i in (0, 1, 2, 3, 4, 6, 7, 8, 10, 18, 19, 20)]:
            assert js.count(old) == 1, old[:60]
            js = js.replace(old, new)
    if smk:                                           # the SMK-37 differences: two sample slots, USR3, USR4, USR3+4 shown locked
        for old, new in SMK_PATCH:
            assert js.count(old) == 1, old[:60]
            js = js.replace(old, new)
    for bad in ('</script', '<!--'):
        assert bad not in js.lower(), bad
    html = ('<!DOCTYPE html>\n<html lang="en"' + (' translate="no"' if smk else '') + '><head><meta charset="utf-8">' + ('<meta name="google" content="notranslate">' if smk else '') + ('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#4b4f57"><link rel="apple-touch-icon" href="pwa-180.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="SMK-37 editor">' if smk else '') + '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
            '<title>' + ('SLOOP 3 - SMK-37' if smk else 'SLOOP 3 editor (FM-1, + Tracker)' if fx else 'SLOOP 3 editor') + '</title>\n<style>\n' + rd('editor.css') + rd('s3-skin.css') + (rd('editor-smk.css') if smk else rd('editor-fm1x.css') if fx else '') + rd('s3-mobile.css') + '</style></head>\n<body>\n' +
            (rd('body.html').replace('<section class="tab" id="tab_seq"></section>', '<section class="tab" id="tab_seq"></section>\n    <section class="tab" id="tab_tracker"></section>\n    <section class="tab" id="tab_arr"></section>').replace('<section class="tab" id="tab_kits"></section>', '<section class="tab" id="tab_padcol"></section>\n    <section class="tab" id="tab_midimap"></section>\n    <section class="tab" id="tab_kits"></section>').replace('<button class="btn sm" id="b_lang">FR</button>', '<a class="btn sm" id="b_inst" href="index.html" style="text-decoration:none" title="Installer">Installer</a><a class="btn sm" id="b_fm1" href="editor-fm1.html" style="text-decoration:none" title="SLOOP 3 editor for the FM-1 (with the Tracker)">FM-1</a><a class="btn sm" id="b_bug" href="https://github.com/JFUnna-Ruan/sloop3-smk37/issues/new/choose" target="_blank" rel="noopener" style="text-decoration:none" data-t="bugBtn">Bug / idea</a><a class="btn sm" id="b_emu" href="#" style="text-decoration:none" data-t="emuBtn">Emulator</a><select class="sel" id="b_man" title="Manual"><option value="" data-t="manBtn">Manual</option><option value="en">English</option><option value="fr">Français</option><option value="es">Español</option><option value="de">Deutsch</option><option value="it">Italiano</option><option value="pt">Português</option><option value="ru">Русский</option><option value="zh">中文</option><option value="ja">日本語</option></select><select class="sel" id="b_lang" title="Language"><option value="en">English</option><option value="fr">Français</option><option value="es">Español</option><option value="de">Deutsch</option><option value="it">Italiano</option><option value="ru">Русский</option><option value="zh">中文</option><option value="ja">日本語</option><option value="pt">Português</option></select>').replace('SLOOP <span>3</span> <small', 'SLOOP <span>3</span> <b class="smkb">- SMK-37</b> <small') if smk else rd('body.html').replace('<section class="tab" id="tab_seq"></section>', '<section class="tab" id="tab_seq"></section>\n    <section class="tab" id="tab_tracker"></section>\n    <section class="tab" id="tab_arr"></section>').replace('<button class="btn sm" id="b_lang">FR</button>', '<a class="btn sm" id="b_smk" href="editor.html" style="text-decoration:none" title="SLOOP 3 editor for the SMK-37">SMK-37</a><select class="sel" id="b_lang" title="Language"><option value="en">English</option><option value="fr">Français</option><option value="es">Español</option><option value="de">Deutsch</option><option value="it">Italiano</option><option value="ru">Русский</option><option value="zh">中文</option><option value="ja">日本語</option><option value="pt">Português</option></select>') if fx else rd('body.html')) +
            '<script>\n"use strict";\n' + js + '</script></body></html>\n')
    if fx and not smk: html = html.replace('SLOOP <span>3</span> <small', 'SLOOP <span>3</span> <b class="smkb">- FM-1</b> <small', 1)
    with open(out, 'w', encoding='utf-8') as f: f.write(html)
    print('%s: %d bytes' % (out, len(html.encode())))
if __name__ == '__main__': main()
