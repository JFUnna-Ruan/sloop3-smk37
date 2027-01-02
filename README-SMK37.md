# Sloop3-Smk37

**SLOOP 3 for the M-VAVE SMK-37** (Pro and Elite): the groovebox firmware [`isod89/sloop3-fm1`](https://github.com/isod89/sloop3-fm1), written from scratch for the M-VAVE FM-1, ported to the SMK-37's panel (37 velocity keys, 16 RGB pads, 8 knobs, 4 faders, two wheels, pedal, TRS MIDI out). The SMK-37 has the same JieLi AC791N (WL82) chip as the FM-1.

> **Unofficial. At your own risk. No warranty.** Tested on one SMK-37 **Elite**. The **Pro** and the **Elite** run the same firmware (they differ in the keys and faders); the two packages only differ in the name the keyboard reports. Make the full flash backup before you install.

## What is here
- The firmware source (this repository; `hal/smk37/` is the SMK-37 port). The FM-1 build changed from V3.5.9 (it takes the shared code of SLOOP 3.4.7): its `fw.area` SHA-256 prefix is now `491e3e505a6ddd7a` (before: `b791c8673e01a80d`).
- **[docs/smk37/CHANGES-vs-FM1.md](docs/smk37/CHANGES-vs-FM1.md): every change from the FM-1 firmware.**
- [docs/smk37/README.md](docs/smk37/README.md): the port's notes.
- `web/editor-smk37.html`: the web editor **SLOOP 3 - SMK-37** (build it with `python3 tools/mkeditor.py --smk37`). Languages: English, Français, Español, Deutsch, Italiano, Русский, 中文, 日本語.
- `web/installer-smk37.tmpl.html` and `tools/release_smk37.sh`: the installer page and the release script.
- The packages (installer page, `.fwsc`, app areas, `install.bat`) are release assets, not in the source tree.

## Install (summary)
1. Connect the keyboard straight to the computer (USB data cable). Chrome or Edge.
2. Make the full 1 MiB flash backup first (the installer page explains how).
3. Use the package for **your model only** (Pro on Pro, Elite on Elite). Never an FM-1 package on an SMK or the reverse.
4. On the M-VAVE firmware or SLOOP Pro: open the installer page and press Install. On a keyboard already running Sloop3-Smk37 **3.5.10 or later**: the same, one click (save your project first; unsaved work is lost).
5. On a keyboard running Sloop3-Smk37 **3.5.9 or older** (it cannot update itself), once: power off, power on holding OCTAVE−, then REC: the disk "WL82 UBOOT" appears. Then use `install.bat` on Windows (see [docs/smk37/README.md](docs/smk37/README.md)).

The M-VAVE updater cannot update a running Sloop3-Smk37: use the installer page.

## DAW mode (SMK-37)
The keyboard as a MIDI controller for a computer: **GLO > MIDI > MODE** (knob 2: SYNTH / DAW), or **`<` and `>` held together for 1.5 s** (the tap of both is still PANIC; entering DAW mode does a PANIC too). Leave it the same way, with the two buttons: in DAW mode the knobs are controllers, so the MODE knob cannot be turned. It is not kept: power-on is SYNTH.

In DAW mode SLOOP's sequencer stops and the controls leave SLOOP alone; everything goes out over USB MIDI and the TRS jack. MIDI IN still plays SLOOP (a sound module for the DAW: tracks on channels 1-5, drums on 10). The map is the DEFAULT map of SLOOP Pro's DAW mode, so a map made for that one fits:

| Control | Bank A | Bank B | Channel |
|---|---|---|---|
| Keys (C3..C6) | notes 48..84 | | 1 |
| OCT- / OCT+ | octave -3..+3 (both: 0) | | |
| K1-K8 | CC 70-77 | CC 102-109 (KNOB BANK) | 1 |
| FADER 1-4 | CC 20-23 | CC 24-27 (FADER BANK) | 1 |
| Pads, bottom row | notes 36-43 | notes 52-59 | 10 |
| Pads, top row | notes 44-51 | notes 60-67 | 10 |
| `<`, `>` | CC 110, 111 (127 then 0, when let go) | | 1 |
| Pitch wheel / mod wheel / pedal | pitch bend / CC 1 / CC 64 | | 1 |

KNOB BANK + FADER BANK together switch the pads' bank. Knobs are absolute (0-127, 2 per click, kept per knob and bank); a knob, fader or wheel sends only when moved, the faders and wheels at most every 8 ms. Not in this version: an editable CC map, LOCAL (the keys also playing SLOOP) and the other panel buttons. FM-1 build: unchanged.

## Safety
The tools never write the boot area (0x00000-0x03FFF), BTIF (0xC0000-0xC0FFF), the factory calibration (0xC1000-0xC1FFF), the stock resources (0xF4000-0xFDFFF) or key_mac (0xFF000-0xFFFFF). Packages built with `--emu-test` are for the emulator only and must never be written to a unit.

## Credits and licence
GPL-3.0 (see `LICENSE`). SLOOP 3: isod89/sloop3-fm1. SMK-37 hardware knowledge: genkigenki/fm1-to-smk37. The update protocol code comes from SLOOP Pro (isod89/sloop-pro), itself from Felucca (Leo Kuroshita, Hügelton Instruments, and M. Geisler). The UNNADRUM drum kit (`assets/kits/unnadrum/`) is the author's own. The DX7 voices of the built-in bank come from a public FM6 bank.

## Sort DX7 banks (Clasificar bancos DX7)

`dx7-picker.html` ([open it](https://jfunna-ruan.github.io/sloop3-smk37/dx7-picker.html)) is a page to pick the 27 voices for the FM6 tab (B1 to B27) out of your own DX7 SysEx library. Drop a ZIP, a folder or `.syx` files on it: everything is read in your browser, nothing is uploaded, and the page holds no bank. Search by name, author or algorithm, listen to each voice (the FM6 engine, in the browser; PC keyboard or MIDI keyboard), fill the 27 slots and save a `.syx` that the editor's FM6 tab loads. Each voice shows its author, file and slot, and identical voices are merged (×2). Every voice also gets a kind, those of SLOOP's sound browser (BASS, KEYS, ORGAN, PAD, LEAD, PLUCK, STAB, VOICE, FX), guessed from its name or, when the name says nothing, from its parameters (marked `?`, and listed by the "guessed from the parameters" filter so you can check them); you can change any by hand. The whole library, with its kinds, can be saved in one `.dx7lib` file and opened again later (drop it on the page), and the page can also remember it in the browser (on by default, and it never leaves your computer); the page still holds no bank. The editor's FM6 tab has a button that opens it. The sources are in `tools-dx7/`. In the nine languages of the editor (the editor button opens it in yours).

**Install the editor as an app.** Open the [editor](https://jfunna-ruan.github.io/sloop3-smk37/editor.html) in Chrome or Edge (Windows, Linux, macOS, Android): an **⬇ App** button appears in the top bar (or use the browser's menu, "Install app" / "Add to Home screen"). It then opens in its own window with its own icon and also works without a connection; it updates itself when you are online. On iPhone/iPad: Share → Add to Home Screen (Safari has no Web MIDI, so the editor cannot talk to the unit there; use it on a computer or Android phone/tablet). It is the same web page, not a separate program.

`editor-fm1.html` ([open it](https://jfunna-ruan.github.io/sloop3-smk37/editor-fm1.html)) is the same editor for an **FM-1** running isod89's SLOOP 3: the original editor plus the Tracker page (with its score view), the DX7 picker button and the connect retry, in the nine languages. It has none of the SMK-37 pages (pad colours, EQ, fader banks). Built with `tools/mkeditor.py --fm1x`. Only tried against a simulated unit so far.
