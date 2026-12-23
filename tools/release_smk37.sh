#!/bin/sh
# Sloop3-Smk37, both models: builds the firmware and one package for the SMK-37 Pro and one for the SMK-37 Elite.
#   tools/release_smk37.sh TOOLCHAIN_BIN SLOOP_PRO_DIR SDK_DIR [OUTDIR (dist)]
# -> OUTDIR/Sloop3-Smk37.fwsc (Pro) and OUTDIR/Sloop3-Smk37-Elite.fwsc (Elite): the same app, each reporting its model.
# SDK_DIR: the JieLi AC79 SDK (see tools/mkfwsc_smk37.py). Nothing is written to a unit: that is the owner's step,
# after the full flash backup (docs/smk37/README.md).
set -eu
TC=$1; SP=$2; SDK=$3; OUT=${4:-dist}
mkdir -p "$OUT"
# (the splash names the model: two builds of the same source, one -DSMK_ELITE)
sh fw/build_smk37.sh "$TC"; cp build/fw-smk37/fw.area "$OUT"/pro.area
SMK_ELITE=1 sh fw/build_smk37.sh "$TC"; cp build/fw-smk37/fw.area "$OUT"/elite.area
PI32V2_LLVM="$TC" python3 tools/mkfwsc_smk37.py "$OUT"/pro.area "$OUT"/Sloop3-Smk37.fwsc --sloop-pro "$SP" --sdk "$SDK" --model pro
PI32V2_LLVM="$TC" python3 tools/mkfwsc_smk37.py "$OUT"/elite.area "$OUT"/Sloop3-Smk37-Elite.fwsc --sloop-pro "$SP" --sdk "$SDK" --model elite
python3 tools/mkpage_smk37.py "$OUT"/Sloop3-Smk37.fwsc "$OUT"/Sloop3-Smk37-Elite.fwsc "$OUT"/Sloop3-Smk37-installer.html --sloop-pro "$SP" --app-pro "$OUT"/Sloop3-Smk37-app-area.bin --app-elite "$OUT"/Sloop3-Smk37-Elite-app-area.bin ${HERO:+--hero "$HERO"}
python3 tools/mkeditor.py --smk37 "$OUT"/Sloop3-Smk37-editor.html
ls -l "$OUT"/Sloop3-Smk37*
