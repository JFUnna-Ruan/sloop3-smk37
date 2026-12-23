# Sloop3-Smk37

**SLOOP 3 for the M-VAVE SMK-37** (Pro and Elite): the groovebox firmware [`isod89/sloop3-fm1`](https://github.com/isod89/sloop3-fm1), written from scratch for the M-VAVE FM-1, ported to the SMK-37's panel (37 velocity keys, 16 RGB pads, 8 knobs, 4 faders, two wheels, pedal, TRS MIDI out). The SMK-37 has the same JieLi AC791N (WL82) chip as the FM-1.

> **Unofficial. At your own risk. No warranty.** Tested on one SMK-37 **Elite**. The **Pro** package is the same build with its own model name; one user has reported it working on a Pro (the version with the master EQ), but I have not tested it on a Pro myself. Make the full flash backup before you install.

## What is here
- The firmware source (this repository; `hal/smk37/` is the SMK-37 port). The FM-1 build is unchanged: its `fw.area` SHA-256 prefix stays `b791c8673e01a80d`.
- **[docs/smk37/CHANGES-vs-FM1.md](docs/smk37/CHANGES-vs-FM1.md): every change from the FM-1 firmware.**
- [docs/smk37/README.md](docs/smk37/README.md): the port's notes.
- `web/editor-smk37.html`: the web editor **SLOOP 3 - SMK-37** (build it with `python3 tools/mkeditor.py --smk37`). Languages: English, Français, Español, Deutsch, Italiano, Русский, 中文, 日本語.
- `web/installer-smk37.tmpl.html` and `tools/release_smk37.sh`: the installer page and the release script.
- The packages (installer page, `.fwsc`, app areas, `instalar.bat`) are release assets, not in the source tree.

## Install (summary)
1. Connect the keyboard straight to the computer (USB data cable). Chrome or Edge.
2. Make the full 1 MiB flash backup first (the installer page explains how).
3. Use the package for **your model only** (Pro on Pro, Elite on Elite). Never an FM-1 package on an SMK or the reverse.
4. Power off, power on holding OCTAVE−, then REC: the disk "WL82 UBOOT" appears. Then use the installer page, or `instalar.bat` on Windows.

The M-VAVE updater cannot update a running Sloop3-Smk37: update through the same route.

## Safety
The tools never write the boot area (0x00000-0x03FFF), BTIF (0xC0000-0xC0FFF), the factory calibration (0xC1000-0xC1FFF), the stock resources (0xF4000-0xFDFFF) or key_mac (0xFF000-0xFFFFF). Packages built with `--emu-test` are for the emulator only and must never be written to a unit.

## Credits and licence
GPL-3.0 (see `LICENSE`). SLOOP 3: isod89/sloop3-fm1. SMK-37 hardware knowledge: genkigenki/fm1-to-smk37. The update protocol code comes from SLOOP Pro (isod89/sloop-pro), itself from Felucca (Leo Kuroshita, Hügelton Instruments, and M. Geisler). The UNNADRUM drum kit (`assets/kits/unnadrum/`) is the author's own. The DX7 voices of the built-in bank come from a public FM6 bank.

## Sort DX7 banks (Clasificar bancos DX7)

`dx7-picker.html` ([open it](https://jfunna-ruan.github.io/sloop3-smk37/dx7-picker.html)) is a page to pick the 27 voices for the FM6 tab (B1 to B27) out of your own DX7 SysEx library. Drop a ZIP, a folder or `.syx` files on it: everything is read in your browser, nothing is uploaded, and the page holds no bank. Search by name, author or algorithm, listen to each voice (the FM6 engine, in the browser; PC keyboard or MIDI keyboard), fill the 27 slots and save a `.syx` that the editor's FM6 tab loads. Each voice shows its author, file and slot, and identical voices are merged (×2). The editor's FM6 tab has a button that opens it. The sources are in `tools-dx7/`. In the nine languages of the editor (the editor button opens it in yours).

`editor-fm1.html` ([open it](https://jfunna-ruan.github.io/sloop3-smk37/editor-fm1.html)) is the same editor for an **FM-1** running isod89's SLOOP 3: the original editor plus the Tracker page (with its score view), the DX7 picker button and the connect retry, in the nine languages. It has none of the SMK-37 pages (pad colours, EQ, fader banks). Built with `tools/mkeditor.py --fm1x`. Only tried against a simulated unit so far.
