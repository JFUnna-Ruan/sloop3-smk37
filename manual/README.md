# BEAT LAB · SMK-37 edition

An illustrated, kid-friendly manual for **SLOOP 3 on the M-VAVE SMK-37** (firmware Sloop3-Smk37), 60 pages, in 9 languages, with five original studio lessons using all five tracks (boom bap, house, acid techno, dubstep, drum & bass) at the end of Part 5, each with where the style comes from.

**PDFs (ready to read/print):** [`pdf/`](pdf/)
English `smk37-beatlab-en.pdf` · Français `-fr` · Español `-es` · Deutsch `-de` · Italiano `-it` · Português (Brasil) `-pt` · Русский `-ru` · 中文 `-zh` · 日本語 `-ja`

## Important
- Unofficial, at your own risk. Written for the SMK-37 **Elite**; the **Pro** and the Elite run the same firmware (they differ in the keys and faders).
- The button sequences are adapted from the FM-1 manual to the SMK-37 panel. They have **not all been verified on the hardware**; if something differs on your unit, please open an issue.
- Translations were prepared with AI help: native-speaker corrections are welcome.

## Build
```
pip install -r requirements.txt     # PyYAML etc.
BEATLAB_CHROME=/usr/bin/google-chrome python3 -m beatlab es      # -> dist/smk37-beatlab-es.pdf
python3 -m beatlab es --html-only
```
Content lives in `content/<lang>/*.yaml` (English is the source). `tools/extract.py` and `tools/inject.py` help to translate as string tables.

## Credits and licences
Based on **BEAT LAB**, the manual for the SLOOP FM-1 (repository `JFUnna-Ruan/beatlab-fm1-ES` and its contributors). Content: CC BY-SA 4.0 (`LICENSE-content.md`); builder code: MIT (`LICENSE`). SLOOP 3 is by isod89, based on Felucca (Leo Kuroshita / Hügelton Instruments). M-VAVE and SMK-37 are trademarks of their owners.
