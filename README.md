# Sloop3-Smk37

**SLOOP 3 for the M-VAVE SMK-37** (Pro and Elite): the groovebox firmware [`isod89/sloop3-fm1`](https://github.com/isod89/sloop3-fm1), written from scratch for the M-VAVE FM-1, ported to the SMK-37's panel (37 velocity keys, 16 RGB pads, 8 knobs, 4 faders, two wheels, pedal, TRS MIDI out). The SMK-37 has the same JieLi AC791N (WL82) chip as the FM-1.

> **Unofficial. At your own risk. No warranty.** Tested on one SMK-37 **Elite**. The **Pro** and the **Elite** run the same firmware (they differ in the keys and faders); the two packages only differ in the name the keyboard reports. Make the full flash backup before you install.

## What is here
- The firmware source (this repository; `hal/smk37/` is the SMK-37 port). The FM-1 build changed from V3.5.9 (it takes the shared code of SLOOP 3.4.7): its `fw.area` SHA-256 prefix is now `491e3e505a6ddd7a` (before: `b791c8673e01a80d`).
- **[docs/smk37/CHANGES-vs-FM1.md](docs/smk37/CHANGES-vs-FM1.md): every change from the FM-1 firmware.**
- [docs/smk37/README.md](docs/smk37/README.md): the port's notes.
- `web/editor-smk37.html`: the web editor **SLOOP 3 - SMK-37** (build it with `python3 tools/mkeditor.py --smk37`). Languages: English, Français, Español, Deutsch, Italiano, Português, Русский, 中文, 日本語.
- `web/installer-smk37.tmpl.html` and `tools/release_smk37.sh`: the installer page and the release script.
- The packages (installer page, `.fwsc`, app areas, `install.bat`) are release assets, not in the source tree.

- **[manual/](manual/)**: illustrated 54-page manual *BEAT LAB · SMK-37* (PDF) in 9 languages.

## Install (summary)
1. Connect the keyboard straight to the computer (USB data cable). Chrome or Edge.
2. Make the full 1 MiB flash backup first (the installer page explains how).
3. Use the package for **your model only** (Pro on Pro, Elite on Elite). Never an FM-1 package on an SMK or the reverse.
4. On the M-VAVE firmware or SLOOP Pro: open the installer page and press Install. On a keyboard already running Sloop3-Smk37 **3.5.10 or later**: the same, one click (save your project first; unsaved work is lost).
5. On a keyboard running Sloop3-Smk37 **3.5.9 or older** (it cannot update itself), once: power off, power on holding OCTAVE−, then REC: the disk "WL82 UBOOT" appears. Then use `install.bat` on Windows (see [docs/smk37/README.md](docs/smk37/README.md)).

The M-VAVE updater cannot update a running Sloop3-Smk37: use the installer page or M-Flasher.

**M-Flasher** (third-party USB utility, v0.13.0, Windows/macOS/Linux) also works, with the `.fwsc` package: choose the file, Review & Flash, and it verifies the write. Tested on an SMK-37 Elite: stock firmware 016 to Sloop3-Smk37, Sloop3-Smk37 to SHRUB and to stock 016 and back, no RESCUE needed. It does not recognise SLOOP 3 and shows "Model not certain"; that is harmless. It can also put the stock or another firmware back over Sloop3-Smk37. The Pro package runs exactly the same firmware as the Elite one (only the model name it reports differs). Make the full backup first, as always.

## Safety
The tools never write the boot area (0x00000-0x03FFF), BTIF (0xC0000-0xC0FFF), the factory calibration (0xC1000-0xC1FFF), the stock resources (0xF4000-0xFDFFF) or key_mac (0xFF000-0xFFFFF). Packages built with `--emu-test` are for the emulator only and must never be written to a unit.

## Credits and licence
GPL-3.0 (see `LICENSE`). SLOOP 3: isod89/sloop3-fm1. SMK-37 hardware knowledge: genkigenki/fm1-to-smk37. The update protocol code comes from SLOOP Pro (isod89/sloop-pro), itself from Felucca (Leo Kuroshita, Hügelton Instruments, and M. Geisler). The UNNADRUM drum kit (`assets/kits/unnadrum/`) is the author's own. The DX7 voices of the built-in bank come from a public FM6 bank.
