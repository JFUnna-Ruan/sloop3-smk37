#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Sloop3-Smk37 (SLOOP 3 for the SMK-37): fw.area -> an installable .fwsc (the stock update path), as SLOOP Pro builds its packages.

  tools/mkfwsc_smk37.py FW.AREA [OUT.fwsc] --sloop-pro DIR --sdk DIR [--model pro|elite|both] [--toolchain BIN] [--product 'SMK-37 Pro_900']
      --model pro (default): Sloop3-Smk37.fwsc    elite: Sloop3-Smk37-Elite.fwsc    both: the two, in OUT's folder (default .)
      One firmware, one hardware, two names: the Pro and the Elite packages carry the same app; what differs is the model the
      package reports (its identity "SMK-37 Pro_9XY" / "SMK-37 Elite_9XY") and the update loader's name ("ota-<model>_900"),
      so M-Vave's updater still takes each unit's own factory package back (the kit's step 7, SLOOP Pro's -DSMK_MODEL).
  (the package's product string "SMK-37 Pro_9xx" is what the SMK's update loader checks: it is the unit's, not the firmware's name)
  tools/mkfwsc_smk37.py FW.AREA OUT.fwsc --sloop-pro DIR --emu-test      (placeholder SDK files: for the emulator only)

It uses SLOOP Pro's package tools (GPL-3.0, Leo Kuroshita and isod89: tools/fm1pkg_make.py, tools/lz4blk.py) and its update
loader (firmware/loader), which it builds with the pi32v2 LLVM toolchain; nothing of those is copied here.
  --sloop-pro DIR   a checkout of isod89/sloop-pro
  --sdk DIR         the JieLi AC79 SDK (cpu/wl82/tools/uboot.boot, cfg_tool.bin, cfg/eq_cfg_hw.bin: their SHA-256 are checked)
  --toolchain BIN   the pi32v2 LLVM's bin/ (default: $PI32V2_LLVM or toolchain/bin)
  --emu-test        no SDK: placeholders for those three files. The package then has NO valid boot code: it runs in fm1-emu,
                    which starts at the app, and must never be written to a unit. The product is named ..._EMU.
The area's first 0x120 bytes (SLOOP 3's own record table, for m-bootloader) are dropped: the package carries the app from 0x120.
"""
import argparse, hashlib, os, subprocess, sys, tempfile
from pathlib import Path

SDK_SHA256 = {"uboot.boot": "4e3b4c220dc96641cb5a723f41e68ce41d5261ae9434bb33fbd7f2c59976ded4",
              "cfg_tool.bin": "276579954f076886a6a7694f65dc71c034a63a2c204b76749065c0ac7b010d1b",
              "cfg/eq_cfg_hw.bin": "41167491bffed4651750719c973d2758adeb9021a5670d02d6a53c85ed80ea7d"}
LOADER_LOAD, LOADER_NAME = 0x01C0A800, b"usb_hid_ota.bin"
MODELS = {"pro": ("SMK-37 Pro", "Sloop3-Smk37"), "elite": ("SMK-37 Elite", "Sloop3-Smk37-Elite")}   # model name, package stem

def build_ota(sp, tc, work, model="SMK-37 Pro"):
    sys.path.insert(0, str(sp / "tools")); import fm1pkg_make as P, lz4blk, struct
    src = sp / "firmware" / "loader"; work.mkdir(parents=True, exist_ok=True)
    def run(*a):
        r = subprocess.run([str(x) for x in a], capture_output=True, text=True)
        if r.returncode: raise SystemExit(f"{a[0]}: {r.stderr or r.stdout}")
    run(tc / "clang", "-target", "pi32v2", "-c", src / "crt0_ldr.S", "-o", work / "crt0.o")
    run(tc / "clang", "-target", "pi32v2", "-Os", "-ffunction-sections", "-fno-builtin", "-DBOARD_SMK37=1", f'-DSMK_MODEL="{model}"', f"-I{sp}/firmware/hal",
        f"-I{sp}/firmware/src", "-c", src / "loader.c", "-o", work / "loader.o")
    run(tc / "ld.lld", "--gc-sections", "-e", "_start", "-T", src / "loader.ld", work / "crt0.o", work / "loader.o", "-o", work / "loader.elf")
    run(tc / "llvm-objcopy", "-O", "binary", "-j", ".text", work / "loader.elf", work / "loader.bin")
    img = (work / "loader.bin").read_bytes()
    if not img or len(img) > 0x14000: raise SystemExit("loader: image empty or too big")
    def head(dcrc, a, b, attr, name):
        body = struct.pack("<HIIBBH16s", dcrc, a, b, attr, 0, 0, name); return struct.pack("<H", P.crc16(body)) + body
    blocks = bytearray()
    for i in range(0, len(img), 4096):
        raw = img[i:i + 4096]; c = lz4blk.compress(raw)
        if len(c) > 4096 or lz4blk.decompress(c) != raw: raise SystemExit(f"loader: block {i // 4096} does not compress below 4096 B")
        blocks += struct.pack("<II", len(c), len(raw)) + c
    body = head(P.crc16(img), len(img), LOADER_LOAD, 0, LOADER_NAME) + bytes(blocks)
    ota = head(P.crc16(body), 0x20, len(body), 0x41, LOADER_NAME) + body
    print(f"loader: image {len(img)} B, ota.bin {len(ota)} B"); return ota

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("area", type=Path); ap.add_argument("out", type=Path, nargs="?", default=None)
    ap.add_argument("--model", choices=["pro", "elite", "both"], default="pro")
    ap.add_argument("--sloop-pro", type=Path, required=True); ap.add_argument("--sdk", type=Path)
    ap.add_argument("--toolchain", type=Path, default=Path(os.environ.get("PI32V2_LLVM", "toolchain/bin")))
    ap.add_argument("--product"); ap.add_argument("--emu-test", action="store_true")
    a = ap.parse_args()
    if not a.sdk and not a.emu_test: raise SystemExit("--sdk DIR (or --emu-test for the emulator only)")
    sys.path.insert(0, str(a.sloop_pro / "tools")); import fm1pkg_make as P
    area = a.area.read_bytes()
    if len(area) < 0x120 or P.crc16(area[0x20 + 2:0x20 + 32]) != int.from_bytes(area[0x20:0x22], "little"):
        raise SystemExit(f"{a.area}: not a fw.area (its app.bin record does not check)")
    app = area[0x120:]
    tmp = Path(tempfile.mkdtemp(prefix="smk37pkg"))
    if a.emu_test:
        root = tmp / "sdk" / "cpu" / "wl82" / "tools"; (root / "cfg").mkdir(parents=True)
        (root / "uboot.boot").write_bytes(b"EMU-TEST-NO-BOOT-CODE" * 100); (root / "cfg_tool.bin").write_bytes(b"\xff" * 1024)
        (root / "cfg" / "eq_cfg_hw.bin").write_bytes(b"\xff" * 256); sdk = tmp / "sdk"
    else:
        sdk = a.sdk
        for rel, want in SDK_SHA256.items():
            got = hashlib.sha256((sdk / "cpu" / "wl82" / "tools" / rel).read_bytes()).hexdigest()
            if got != want: raise SystemExit(f"{rel}: SHA-256 {got}, not the tested SDK's ({want[:12]}...)")
    P.SDK = sdk; P.set_board("smk37")
    models = ["pro", "elite"] if a.model == "both" else [a.model]
    if a.product and len(models) > 1: raise SystemExit("--product names one package: use --model pro or elite")
    for m in models:
        name, stem = MODELS[m]
        if a.model == "both": out = (a.out or Path(".")) / (stem + ("-emu" if a.emu_test else "") + ".fwsc")
        else: out = a.out or Path(stem + ("-emu" if a.emu_test else "") + ".fwsc")
        ota = build_ota(a.sloop_pro, a.toolchain, tmp / ("loader-" + m), name)
        product = a.product or (f"{name}_900" if not a.emu_test else f"{name}_9EMU")
        if a.emu_test and "EMU" not in product: raise SystemExit("--emu-test: the product must say EMU")
        if not product.startswith(name + "_"): raise SystemExit(f"--product {product!r}: the {m} package's identity starts with {name + '_'!r}")
        fl = P.flash_image(app, P.KEY); pkg = P.ufw(fl, ota, product)
        out.write_bytes(pkg)
        if not a.emu_test: out.with_name(out.stem + "-app-area.bin").write_bytes(fl[0x4000:])   # (flash.bin[0x4000:]: what instalar.bat and the JieLi tools write; the installer page offers it)
        print(f"package {out}: {len(pkg)} B, identity {product}" + ("  (EMULATOR TEST ONLY: no boot code)" if a.emu_test else ""))

if __name__ == "__main__":
    main()
