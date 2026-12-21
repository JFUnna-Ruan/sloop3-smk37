#!/bin/sh
# Try an SMK-37 package in joakimeriksson's fm1-emu (headless) and check what it writes to flash.
#   tools/smk37_emu.sh FM1_EMU_BINARY PACKAGE.fwsc [MS (4000)] ['keys']   e.g. keys 'T:PATCH,500:enc0:+3'
# Writes work/smk37/: lcd_<ms>.bmp (the screen), out.wav (the audio), trace.txt.  Exit 1: a write outside the windows.
set -eu
EMU=$1; PKG=$2; MS=${3:-4000}; KEYS=${4:-}
mkdir -p work/smk37
FM1_FLASH_TRACE=1 "$EMU" --fwsc "$PKG" --ms "$MS" --steps 4000000000 --snap "$((MS / 2)),$MS" --wav work/smk37/out.wav \
    ${KEYS:+--keys "$KEYS"} 2> work/smk37/trace.txt | tail -5 || true
mv -f work/lcd_*.bmp work/smk37/ 2>/dev/null || true
python3 tools/smk37_flashcheck.py work/smk37/trace.txt
