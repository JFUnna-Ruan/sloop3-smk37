# Sloop3-Smk37

The firmware is called **Sloop3-Smk37**: SLOOP 3 on the M-Vave SMK-37. It shows that name at the start, in the menu (VERSION 3.5.9-SMK37) and as its USB-MIDI port; the package's product string `SMK-37 Pro_9xx` is only what the SMK's update loader checks.


Status: not tested on hardware. It does build for the chip (pi32v2 LLVM, see the main README: `fw/build_smk37.sh toolchain/bin`),
and the build's own checks pass: xipcheck, stackcheck, the unpack test. What exists: the flash map (`core/flashmap.h`), the
panel's logic and registers (`hal/smk37/`), the compatibility layer that lets `fw/main.c` run on it (`compat.c`) and
`fw/build_smk37.sh` (it makes `build/fw-smk37/fw.area`; there is **no installer for the SMK yet**).

## The RAM: why the SMK build differs

SLOOP 3 fills the chip's RAM almost to the byte, and the SMK's panel needs about 4 KB more than the FM-1's. Taken
back without changing what the instrument does: the second core's stack 6144 -> 4096 (tools/stackcheck.py: its worst
case is 2576), the free take's events 12 -> 8 bytes (times in 16 us), the USB queues and the display's line buffer
in the slot's RAM, the SMK's own state in the low RAM. The FM-1 firmware is byte-identical to before.

## Trying it in fm1-emu (joakimeriksson/fm1-emu)

1. Build the batch runner with no downloads: it needs only its own crates (`fm1-isa`, `fm1-core`, `fm1-soc`, `fm1-emu`);
   in a copy of the repo, cut `members` in `Cargo.toml` to those four and `cargo build --release --offline -p fm1-emu`.
2. A package for the SMK-37: `tools/mkfwsc_smk37.py build/fw-smk37/fw.area Sloop3-Smk37.fwsc --sloop-pro DIR --emu-test` makes one
   that runs in the emulator (placeholder SDK files: no valid boot code, never for a unit; its product says EMU). It uses
   SLOOP Pro's package tools and update loader (a checkout of isod89/sloop-pro) and builds the loader with the pi32v2
   toolchain. For a real package give `--sdk` (the JieLi AC79 SDK: its three files are checked by SHA-256) in place of
   `--emu-test`.
   fm1-emu boots SLOOP 3 slowly: its timer runs at 24 MHz where SLOOP 3 assumes 60, so the start-up waits are 2.5 times
   longer (the unmodified FM-1 build does the same): the screen is up after ~8 emulated seconds, ~7 minutes of real time.
3. `tools/smk37_emu.sh target/release/fm1-emu Sloop3-Smk37.fwsc 4000 'T:PATCH'` runs it headless, takes screenshots, records
   the audio and checks every flash erase and program against the two allowed windows (`tools/smk37_flashcheck.py`).
   The emulator's own page (`/smk37/`) takes `?package=URL` for a package served over https with CORS.

What the emulator can and cannot tell us: it models the SMK-37's panel from the same kit map this port was written
from, so it checks the firmware against the map, not the map against the unit. The three open points (SPI2 done bits,
ADC mux lag, encoder sense) are settled only on a real unit.

## Two models: SMK-37 Pro and SMK-37 Elite

One hardware, one firmware, two names. `tools/mkfwsc_smk37.py ... --model both` (or `tools/release_smk37.sh`) makes
`Sloop3-Smk37.fwsc` for the Pro and `Sloop3-Smk37-Elite.fwsc` for the Elite. The app inside is the same; each package
reports its model (identity `SMK-37 Pro_9XY` / `SMK-37 Elite_9XY`) and carries an update loader of that model's name
(`ota-SMK-37 Pro_900` / `ota-SMK-37 Elite_900`), so M-Vave's updater still takes each unit's own factory package
back. Use the package of your model. Checked here: the two packages differ only in those names (and their checksums), and
both load in fm1-emu. Installed and working on real units (see below).

Confirmed on hardware: V3.5.3 on an Elite (the MIDI clock out of the TRS jack to an FM-1); V3.5.4 on an Elite (a song changes its parts) and on a Pro (a user reports it works).

## Controls (phase 8)

Through compat.c the FM-1's buttons, encoders, 27 keys and the pads (as the 16 white keys in reading order: notes, or the
steps in the step pages) work as in SLOOP Pro's layout. On top, in `fw/main.c` (`smk_controls`, `BOARD_SMK37` only):
- key and pad velocity (the key's own: the FM-1 plays 0.8, or by OCTAVE+/- on drums),
- the pitch wheel bends every track by the BEND range (GLO > MIDI 3), the mod wheel is CC 1,
- the four faders are CC 7 (LEVEL), 74 (FILTER), 91 (REVERB), 94 (DELAY) of the track shown, taken over where they stand
  (a control acts when it moves).
- the pads, KNOB BANK + FADER BANK together to change their mode, and again to go on: DRUM KIT (the default: a pad is a drum sound
  of the first drum track, whatever track is shown; orange, bright while held; on the main screen only), KEYS (the pads are the 16
  white keys: notes, and the steps on the step pages), then FX, SEQ, GLO, SONG, EDIT, SEL, ARP (V3.5.2: that layer is kept open, like
  layer + HOME: its button blinks, the screen says "PADS: FX" and so on, and the pads do that layer's job),
- `<` / `>` on the main screen (TRACKS, a melodic track): the sound group, BASS, KEYS, ORGAN, PAD, LEAD, PLUCK, STAB, FX, YOURS, DX7,
  FAVS (V3.5.2; VOICE is left out; the first sound of the next group that has one is loaded, the group name shows on the screen;
  tempo stays on the SELECT knob),
- DX7 in turquoise, like the original's buttons (V3.5.2): the DX7 title of the sound list, and the pads while the track shown plays a DX7 voice,
- a layer page opened with a plain tap (not held): on FX, GLO, SEL and ARP the pads do that layer's job (punch-in, mutes and solos,
  key, roll). EDIT, SEQ and SONG pages are left out, so you can play while editing a sound. New in V3.5.2; untested on a unit
  beyond the pad-mode rotation,
- K1, the master, starts at 88 % (SLOOP 3 plays 0.5 x^2 of it: 62 % was about 6 dB quieter; there is no pot on the SMK).
- KNOB BANK alone, let go: bank B of the knobs (again: back to A). Bank A is the FM-1's layout (K1 master, K2 SELECT, K3/K4 algorithm/presets, K5-K8 the dials). In B the eight knobs are controllers of the track shown, kept per knob, 3 a click, starting at 64: K1 CUTOFF (CC 74), K2 RESONANCE (71), K3 ATTACK (73), K4 RELEASE (72), K5 REVERB (91), K6 DELAY (94), K7 GLIDE (5), K8 LEVEL (7); the screen says "B: CUT RES ATK REL". My own choice, not SLOOP Pro's; untested on a unit. Since V3.5.2 bank B works on the main screen only (TRACKS, no layer open): in a submenu or a layer the knobs are the FM-1's again, and B goes on when you are back.
- Battery: mux C address 7, shown as SLOOP 3's % with the FM-1's conversion (assumption: M-VAVE's own bars sit at about the same raw values on both; the divider is not measured, so the % is approximate). The charger pin (PB1) is never touched; below 10 % (and not on USB) a LOW BATTERY message shows once; unlike the stock firmware nothing stops, and the SMK may switch off unannounced.
- SEQ held + `<` / `>`: the step page back / forward (as OCT- / OCT+ there); without SEQ they are one SELECT click.
- Outer keys (5 below and 5 above the 27): on a synth track they play that track's notes (its scale, octave and chord); on the drum track, its sounds (C kick, D snare, E hat; a black key is the white key on its left; G# cowbell, A open hat, B crash, C ride).
- A fresh SMK-37 project starts dry (every track's reverb, delay and chorus send at 0); the sounds' own sends come back when a sound is chosen.
- SAVE FAILED shows the line of `app/store.c` that stopped and the flash id (`SAVE FAILED 261 EB6014`): quote both in a report.
- Pad colours: the 16 pads take the colour of the track shown (the drum track's in DRUM KIT mode on the main screen); a layer held says its own.
- Pad picker: SLOOP 3's own SOUNDS page (EDIT, or turning PRESETS): outside the main screen the pads are the 16 white keys in reading order, so a pad chooses (and plays) a sound of the page, `<` `>` or SELECT turn the page. It is not SLOOP Pro's picker (no automatic opening on K4, no pinning by KNOB BANK: that button is the knob bank here).
Nothing on this list is done for a unit: all of it is untested on real hardware.

RAM again: the second core's exception stack 512 -> 256 and the USB receive queue 64 -> 32 packets (a packet is 16: the host
waits when it does not fit) make room for the pads. If more is needed, the next candidates are an effect or an engine (the
owner of this port prefers losing an FX to losing an instrument).

## Pedal, outer keys, `<` `>` and the TRS jack (phase 14)
- **Sustain pedal:** the rest level is read at power-on (either polarity); down when 450+ away, up within 250, three equal readings in a row; down for over 120 s without a change: the new rest. Down keeps the notes let go sounding (KBD HOLD's mechanism, synth tracks with the arp off) and sends CC 64. Not tested on a unit.
- **Outer keys:** drum sounds of the drum track on every screen: C3 kick, C#3 clap, D3 snare, D#3 rim, E3 hat; G#5 cowbell, A5 open hat, A#5 tom, B5 crash, C6 ride. They share key slots with some black keys (F#3...), so a black key and an outer key pressed together can end each other's note.
- **`<` `>`:** one SELECT click back / forward.
- **TRS MIDI OUT:** UART1 TX on PC7 at 31250 baud, every MIDI message the firmware sends, with or without a computer. V3.5.3: confirmed on an Elite (the MIDI clock reached an FM-1 on its TRS MIDI IN, with the SMK-37 as master). In V3.5.2 and before it sent nothing: the transmitter waited for a flag that only appears after the first byte has gone. The MIDI clock out (GLO > MIDI 2 > CLOCK) now also goes out on this jack with no computer connected.
- **Not done:** USR3 and USR4 are not removed from the SAMPLE/GRAIN/SLICE/TEXTURE source lists (that would change value ranges shared with the FM-1 and its editor): there they read "--" and make no sound.
- RAM: the CRC-32 table is a 16-entry nibble table on the SMK (the FM-1 keeps the byte table).

## Recovery (phase 16)
- **RESCUE:** hold OCTAVE- alone while powering on. REC there restarts the chip into its USB download mode (the mask-ROM UBOOT: a disk appears, write a backup or a package with the JieLi tools); PLAY starts with an empty project. (Until phase 16 this did not work on the SMK: the raw button read returned 0.) Both octave buttons at power-on also open RESCUE: the FM-1's calibration does not exist here.
- **UBOOT by MIDI:** the SysEx `F0 22 24 35 7D F7` over USB restarts the chip into the same download mode.
- **Update from the running firmware (3.5.10):** the app answers the updater's handshake and the "enter upgrade" command (`F0 22 24 35 7F F7`), so the installer page updates a running Sloop3-Smk37 (see CHANGES-vs-FM1.md, "V3.5.10"). M-VAVE's own updater still gets no answer (it wants its own package). The 3.5.9 and older builds do not have this: they go in through RESCUE, below.

## Matrix columns (phase 16)
The emulator showed that every button, key and encoder was read one column early (OCTAVE- read as ">", FX as ARP, SEQ PLAY not at all): the rows read at tick t were filed under the column shifted at t - 2, but the kit's codes (docs/01 5.2: "with this order the codes apply unchanged") name a column by the tick its rows are read in, one after the one shifted (SMK_ROW_LAG 1). The PC tests used a chip model with the same mistake, so they passed; they now place a contact one column before the code's. Checked in the emulator: OCTAVE-, FX and SEQ PLAY now read as themselves, and holding OCTAVE- at power-on opens RESCUE.


## Updating from a running Sloop3-Smk37 (mask-ROM route)

From 3.5.10 the installer page updates a running Sloop3-Smk37 directly (save your project first). M-Flasher (v0.13.0) with the `.fwsc` package also installs it (tested on an Elite, over the stock firmware and over SHRUB). A 3.5.9 or older build does not answer the page, so it goes in through the chip's
mask-ROM bootloader (docs/02 of the kit, 5.1), after the full flash backup. Use this route once to reach 3.5.10:
1. Power off. Hold OCTAVE- alone and power on: the RESCUE screen. Press REC: the keyboard becomes the USB disk `WL82 UBOOT`.
2. With `jl-uboot-tool` (an elevated console on Windows), in whole sectors, and only the app area:
```
python jluboottool.py --device <device> --chip wl82 "erase 0x4000 0x99000"
python jluboottool.py --device <device> --chip wl82 "write 0x4000 Sloop3-Smk37-Elite-app-area.bin"
python jluboottool.py --device <device> --chip wl82 "read 0x4000 0x99000 check.bin"
```
`Sloop3-Smk37-<Pro|Elite>-app-area.bin` (0x99000 bytes, SHA-256 in `SHA256SUMS.txt`) is `flash.bin[0x4000:]` of that model's package. The two differ (the Pro and the Elite have their own build): write only the one for your model. `check.bin` must be identical to it. Never write 0x0000-0x3FFF, 0xC0000-0xC1FFF or 0xFF000-0xFFFFF. Power-cycle to leave UBOOT.

## Notes (latest build)

- **Mod wheel** = vibrato of 0..about 1 semitone (pitch LFO depth), with a small dead zone; it returns to the sound's own value at 0.
- **Save**: the project check (CRC) on the SMK now masks each byte to 8 bits; before, every autosave ended in SAVE FAILED.
- SYSTEM page, knob 4 (with USB MIDI connected): `<load>% L<late> P<pitch> M<mod>` for wheel/CPU diagnostics.

- **Every change from the FM-1 firmware**: see [CHANGES-vs-FM1.md](CHANGES-vs-FM1.md). The FM-1 build changed from V3.5.9 (shared code from SLOOP 3.4.7; hash now 491e3e505a6ddd7a).
- **Bug fixes**: see [BUGFIXES.md](BUGFIXES.md) (drum pads cutting the arpeggio of a held key).
