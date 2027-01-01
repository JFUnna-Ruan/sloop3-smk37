# Sloop3-Smk37: every change from the FM-1 firmware

Sloop3-Smk37 is SLOOP 3 (`isod89/sloop3-fm1`) ported to the M-VAVE SMK-37 (Pro and Elite). This page lists what differs from the FM-1 build. Everything is at your own risk; nothing here has been tested on more than one unit.

**The FM-1 build up to V3.5.8 was unchanged** (`build/fw/fw.area` SHA-256 prefix `b791c8673e01a80d`). **From V3.5.9 it is not**: the shared code now takes SLOOP 3.4.5-3.4.7 from isod89/sloop3-fm1 (their own changes, not guarded by `BOARD_SMK37`), the limiter and the interrupt stack (384 bytes). The FM-1 build still compiles; its prefix is now `491e3e505a6ddd7a`. This repository does not publish FM-1 packages.

## 1. The two models
- Two packages from one source: **SMK-37 Pro** and **SMK-37 Elite** (`-DSMK_ELITE`). The splash shows the logo with "SMK-37 PRO" or "SMK-37 ELITE" under it.
- Use a package only on its own model (Pro on Pro, Elite on Elite). Never an FM-1 package on an SMK or the reverse.
- The firmware is named **Sloop3-Smk37** (menu: VERSION 3.5.9-SMK37; USB-MIDI port). The product string `SMK-37 Pro_9xx` is only what the SMK's update loader checks.

## 2. Hardware (hal/smk37)
- Panel: 37 velocity keys, 16 RGB pads (WS2812 over SPI1 DMA), 8 knobs, 4 faders, pitch wheel, mod wheel, sustain pedal, 19 button LEDs, the LCD (no backlight pin), battery.
- WS2812 reset lengthened (7 × 36 zero bytes before each frame): fixes the pad palette alternating at each pad press.
- Button LEDs: KNOB BANK, FADER BANK, `<` and `>` are lit (LEDs 0-3). LED 18 is REC's text and follows REC. Any button lights while it is held. HOME is normal.
- TRS MIDI out, the pedal (CC 64 out), battery reading and a low-battery warning.
- PB1 never driven; PH6/PH8/PH9/PA9 are matrix inputs (never outputs); the FM-1's TRS MIDI IN (PH8) stays disabled.

## 3. Flash and memory
- App area `[0x4000:0x9D000)` = 626,688 bytes. Sample bank moved 16 KB later on the SMK only (`FM_BANK_REL` 0x49400; FM-1 0x45400), to make room for the DX7 table.
- Factory kit **UNNADRUM** (sampled, 16 zones, 81,562 bytes) stored in the app area at 0x78000 (`FM_KIT_REL`). It takes the place of the **CHIP** kit; it is read in place and does not use a USR slot.
- FM6 bank sector 0x9D000; a built-in bank of 27 blank voices ("INIT VOICE"; no third-party patches in the firmware) is used when the unit has no bank of its own; load DX7 banks from the editor. Your own saved bank, or SLOOP 2.8's, takes priority.
- Sample slots: **USR1 and USR2** (80 KB each, about 7 s). USR1+2 as one kit. USR3, USR4 and USR3+4 are shown in red and cannot be chosen.
- Write guards (compile time and driver): the SMK's windows are 0x9D000-0xBB000 and 0xC2000-0xEA000. Never written: 0x00000-0x03FFF (boot), 0xC0000-0xC0FFF (BTIF), 0xC1000-0xC1FFF (factory calibration), 0xF4000-0xFDFFF (stock resources), 0xFF000-0xFFFFF (key_mac).
- Update route: the M-VAVE updater cannot update a running Sloop3-Smk37; use the mask-ROM route of the installer (OCTAVE− held at power-on, then REC, disk "WL82 UBOOT").

## 4. Playing
- Drum kit on the pads by default: 16 pads = the 16 kit sounds. **KNOB BANK + FADER BANK** together switch the pads between DRUM KIT and KEYS and, pressed again, FX, SEQ, GLO, SONG, EDIT, SEL, ARP (V3.5.2). Also V3.5.2: `<` / `>` step the sound groups (BASS ... FAVS) on TRACKS, and a layer page opened with a tap (FX, GLO, SEL, ARP) gives the pads that layer's job. DX7 shows in turquoise (list title, pads on a DX7 voice). Pad colours are kept on the unit: 34 bytes ("PC" and the 16 colours) after the theme in the sounds bank, written when a colour changes; a bank without them reads as before, but an older firmware does not read a bank that has them.
- Pad colours by kind of sound (editable in the editor): kick red, snare and clap white, hats and crash yellow, toms and rim blue, ride and conga green, cowbell purple.
- Pad layers: SAVE held shows the patterns (pads 0-7), loop (12), song rec (13), track (14), song (15). GLO held shows mutes (0-4), solos (8-12), tap tempo (13), FILL (14), BAR (15) laid out like the screen. FX, HOME and EDIT layers are as on the FM-1.
- The outer keys play the track's instrument; `<` `>` are one SELECT click back and forward.
- Pitch wheel bends all tracks; the mod wheel is vibrato (CC 1); the pedal is sustain.
- **Faders**: FADER BANK steps G, T1, T2, T3, T4, T5. G (general) is ATTACK, DECAY, SUSTAIN, RELEASE of the track shown (synths only). T1..T5: the four faders are LEVEL, FILTER, REVERB, DELAY of that track (T1-T4 the synth tracks in the panel's order, T5 the drums), so every track can be mixed. Power-on and RESET: bank G.
- **Knob bank B** (KNOB BANK alone): K1 CUTOFF, K2 RESONANCE, K3 ATTACK, K4 RELEASE, K5 REVERB, K6 DELAY, K7 GLIDE, K8 LEVEL of the track shown. Bank A is the FM-1's layout. Since V3.5.2 bank B works on the main screen only (TRACKS, no layer open); in a submenu or a layer the knobs are the FM-1's again, and B goes on when you are back (pressing KNOB BANK there says "B: ON THE MAIN SCREEN").
- **PANIC**: `<` and `>` together: every sound released, pedal, keyboard hold, bend and vibrato cleared; the sequencer goes on.
- **RESET of the controls**: FADER BANK held 2 s: fader bank G, knob bank A, pads to drum kit, knob values 64, every track's level 0.45, filter off. It does not restore a sound's own values.
- K4 opens SOUNDS: engine, group, page and the FAV wheel (DX7 category included). USR3 and USR4 show in red in the kit picker.

## 5. Sound and behaviour
- Instruments +9 dB (not the drums) so they sit with the drums.
- The 27 DX7 voices of the earlier built-in bank each carried their own gain (V3.5.2; that bank is now blank, the editor's DX7 picker still levels the voices you load), measured as heard (K-weighted, three keys) so that they match the factory sounds' median: before, at one gain, they ranged from -16.6 to +12.9 dB. B12 is held at -13 dB and B27 at +9 dB (its peak). Your own DX7 bank keeps the one gain, 0.75.
- FX sends start at 0.
- The arp tempo and track 3 bug fixed (PROB=0).
- TRACKS page: the engine tag is shortened to fit instead of dropped.
- Save: the project CRC now masks each byte (`v & 255`); before, every autosave ended in SAVE FAILED.

## 6. Web editor and installer
- **SLOOP 3 - SMK-37** is its own file (`tools/mkeditor.py --smk37` -> `Sloop3-Smk37-editor.html`); the FM-1 editor is untouched. languages EN FR ES DE IT PT RU 中文 日本語 (editor only; the keyboard's screen is English only).
- Kit page: destinations USR1, USR2, USR1+2; USR3, USR4, USR3+4 locked in red; about 7 s per slot. Keys description: 37 keys.
- Pad colours tab: the 16 colours; sent with a new command `ED_PADCOL` (SMK only; kept on the unit since V3.5.2, and the editor also sends them at each connection).
- Installer page: cyberpunk look, EN FR ES, model check Pro/Elite, one package per model. `install.bat` installs through the mask-ROM route with a SHA-256 read-back.

## 7. Diagnostics left in (off by default)
`SX_DIAG_WHEELS`, `SX_DIAG_NOMOD`, `SX_DIAG_NOSAVE`, `SX_DIAG_PADS`, `SX_DIAG_LEDS`, and the SYSTEM page's `P.. M..` text.

## 8. Not done / unknown
- The volume of the SAMPLE engine with your own samples (USR1, USR2) depends on what you record; the factory SAMPLE sounds are within 1.5 dB of the others.

## Controls on the editor's LIVE page (SMK-37)
The ED_LIVE answer carries 16 bytes more after the pads on the SMK-37 build only (`BOARD_SMK37`): knob bank, fader bank, pads' mode, the eight bank-B knob values, the four fader values, and a 1 as marker. The editor shows them beside the mix ("Knobs and faders"). The FM-1 build is unchanged. Tested on an SMK-37 Elite (Pro not tested): the editor works with the older firmware too (it then shows what each control does, without the state).

## Outer keys and chords (SMK-37)
The ten outer keys (five below and five above the 27) now write the step edited on the NOTES page (a chord in all its notes, up to four), start a take when REC is armed, and keep the step from advancing while they are held. Before, they only sounded. Since V3.5.2 ERASE (EDIT held + an outer key: its note or chord out of the pattern, or the drum sound; playing: where the playhead passes, while held) and ROLL (ARP held + an outer key: it repeats on the grid, KNOB 1 the rate) work with them too; the drums' mute mode (EDIT + a black key) does not, as they have no black keys.

## Master EQ (SMK-37)
A three-band EQ on the master bus: LOW (below about 250 Hz), MID and HIGH (above about 4 kHz), each from -12 to +12 dB; at 0 nothing runs and the sound is exactly the dry one. Two places: GLO > EQ (the first three knobs), and a new FADER BANK step after T5, "EQ", where faders 1 to 3 are LOW MID HIGH (the middle is 0 dB) and fader 4 is the master volume (the volume knob takes it back once turned). Like DUST, DUCK and the DJ filter, it is not saved in the project and starts at 0. SMK-37 builds only: the FM-1 build is unchanged (hash b791c8673e01a80d). To make room in the firmware slot, four start-up-only functions (snd_init, master_init, fx_init, gb_tables_init) now run from the flash window.

## Editor: Score view in the Tracker
A button on the Tracker page swaps the grid for a grand staff: the synth tracks' notes (middle C and up on the top staff), a bar of 16 steps each, beamed by the beat, with rests, sharps, chords and the playhead while the song plays. Read only; drums are not shown. A note shows as long as the gap to the next one, so a pedalled arpeggio reads as sixteenths.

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

## DX7 picker: volume levelling (web page, not firmware)
`dx7-picker.html` ("Sort DX7 banks") has a box, on by default, "Level the volume of the 27 voices when saving". At save it renders each voice offline with the page's port of the FM6 engine (K-weighted, the loudest 400 ms of 2 s, three keys, as `tests/level_tool.c` measures a sound) and moves the output level of the voice's carriers until it matches the median of the factory sounds, to within 0.4 dB. The port agrees with the firmware's engine to about 0.34 dB (600 voices). Voices that are silent are left as they are; voices whose carriers are already at 99 and are still too quiet stay as they are (the page says how many). The saved selection (.json) is not changed, only the .syx. `tests/level_tool.c vmem FILE N` measures voices of a file of 128-byte VMEMs with the real engine.

## V3.5.10: update from the running firmware

The installer page works on a keyboard that already runs Sloop3-Smk37: no RESCUE, no Python, no `install.bat`. The page sends M-UPGRADE's "enter upgrade" (`F0 22 24 35 7F F7`), the firmware answers the handshake with its package identity (`SMK-37 Pro_900` / `SMK-37 Elite_900`), pulls the package from the page, checks it and stages the package's own update loader; the loader then writes the app area, as after the stock firmware's update.
- **Code:** `app/ota.c`, `app/ota.h`, the hooks in `fw/main.c`, `sys_update_mode` in `hal/fm1/cpu1.c`. The protocol and the staging are SLOOP Pro's `firmware/src/ota.c` (Felucca: Leo Kuroshita and M. Geisler, GPL-3.0), cut down: only the package's own loader (`FELUCCA-LOADER-1`) is accepted, never M-Vave's; a package whose `flash.bin` is not the SMK-37's (0x9D000 bytes) is refused before anything is erased.
- **Flash:** the staging area is `0xBB000-0xBFFFF` (the stock VM's last five sectors), the record is its last page (`0xBFF00`) and the retained RAM (`0x01C7FD88`). `core/flashmap.h` now lets the flash driver write up to `0xC0000` (BTIF and everything above stay refused); `app/ota.c`'s hooks allow only that range. The project store, the user sounds and the samples are not touched.
- **RAM:** the code runs from the flash window (`.xtext.ota`); its buffers (4 KB) are the project buffer's (sbuf), so nothing was taken from the sound. Two small RAM functions do the erase and the page writes.
- **While it updates:** the sound and the second core are stopped and the screen says UPDATE. Unsaved work is lost: save first. A refused or failed update shows FAILED with a code, says nothing was written, and reboots. The host must answer within 5 s per request (three tries) and the whole session within 2 minutes.
- **Tests:** `tests/ota_test.c` (a host serving a real package, a flash that only clears bits): the record, the staged loader byte for byte, a write error, a bad read-back, a silent host, a truncated package. In the emulator (`OTA_EMU_TEST=1 sh fw/build_smk37.sh`, never a release): the erase / program / read steps across pages and the failure screen and reboot.
- **The first time** the keyboard still needs the RESCUE route (3.5.9 cannot update itself).

## V3.5.9: SLOOP 3.4.5 to 3.4.7 (isod89), a MIDI channel per track, the limiters

Base now SLOOP 3.4.7 (it was 3.4.4 plus the 3.4.5 tempo fix). Tested on an Elite: the mute, MUTE HOLD, saving and reloading, the MIDI channels (keyboard and editor), REC following the track, the step erase. The two limiters were tested only in the emulator and on the PC (sound tests), not yet by ear.
- **A mute ends with its pattern** (3.4.6): a muted track is heard again when it takes another pattern, as in SLOOP 2.8. HOME > SEQ > **MUTE HOLD** keeps the mute as before. With SONG on, each song line has its own mutes, so the setting does nothing there.
- **REC follows the track** (3.4.7, GLO > REC > TRACK: KEEP on by default): changing track while recording carries the take on in the new one. SONG is shown on the main screen while SONG is on.
- **MIDI channel per track** (3.4.7, issue #66): GLO > **MIDI CH** (tracks 1-4), the drums' in GLO > DRUMS > CH. In and out; saved in each project (an old project keeps the default channels 1-4 and 10). The editor has them in SETTINGS > MIDI. MIDI IN must be on TRACKS to receive.
- **Sequencer** (3.4.5): a chain plays each pattern to the end of the longest track and starts from its first pattern; SEQ + a step held and let go untouched clears it (every note of it on a synth track); NUDGE moves one step at a time; CLICK is saved with the project; long messages are not cut at 24 bytes.
- **Saving a heavy project** (3.4.5): a sound taking 78 to 85 % of the time never left the 1.3 ms the save waited for, and it stood at SAVING until STOP.
- **Limiter** (3.4.5, as SLOOP 2.6): down at once, and it waits 35 ms after the last peak before it comes back up. Before, it came up between the cycles of a loud bass and went down again at each, a buzz at the bass's pitch. **USB AUDIO FULL** has its own limiter (it clipped).
- **Editor**: the answers to a request are matched to it (a late answer taken for the next one gave "offset is out of bounds / bad request"); the MIDI channels and MUTE HOLD.
- **Memory**: the code was 360 bytes over. `texture.c` is compiled for size as upstream does, the second core's stack is 3584 bytes (its deepest measured 2.3-2.7 KB) and the interrupts' 384 (deepest 156 + 28). `tools/stackcheck.py` checks these rooms.
- **Not taken from 3.4.5-3.4.7**: the mix rebalance and KEYS +5 dB (the SMK already has its own +9 dB on the instruments), the second core's fault check, the sample bank's move, the FM-1's faded screens.

## V3.5.8: the panel buttons as controllers, a steadier mod wheel

The built-in FM6 bank is now 27 blank voices ("INIT VOICE"): the firmware carries no third-party DX7 patches. Load banks from the editor. Same version number; packages and pages rebuilt.
- **DAW mode, panel buttons**: each sends a CC (127 when pressed, 0 when let go) on the controls' channel, and does nothing else on the unit. The numbers are SLOOP Pro's, so LEVIATHAN uses them as they are: SEQ PLAY 115, SEQ REC 117, SEQ 112, FX 113, PARA 114, ARP 118, NOTE REPEAT 119, SCALE 85, CHORD 86, BT 88. GLOBE (GLO) and PATCH (HOME) keep their SLOOP jobs, so GLO > DAW MAP stays open in DAW mode. The numbers are fixed (not in the map).
- **Mod wheel**: a hysteresis (up at 12, back to 0 under 6). A wheel resting near the old threshold (8) flipped between 0 and 8 all the time and filled the MIDI stream.
- The editor's diagram (MIDI MAP > "Open the diagram in a window") shows the buttons' CC numbers.
- With LEVIATHAN 0.17 (a patch for Sloop3-Smk37: it reads the map from the keyboard): the pads play the drums, K1-K8 turn the selected instrument, the faders set the volumes of tracks 1-4, `<` `>` change track and the buttons run the transport and the main actions. Tested on an Elite.
- The FM-1 build is unchanged (hash `b791c8673e01a80d`).

## V3.5.7: DAW MAP on the keyboard, and remappable SYNTH controls
- **GLO > DAW MAP** (SMK-37 only): the whole map is edited on the unit, with no computer. KNOB 1 picks the item (channels, K1-K8 A/B, faders A/B, pads A/B with note names, MOD, `<`, `>`, SYNTH K1-K8, SYNTH F1-F4), KNOB 2 sets its value, KNOB 4 turned right brings back the defaults. A change is kept 1.5 s after the last one.
- **SYNTH controls** (`ED_MIDIMAP` now 74 bytes; an older 62-byte editor or firmware still works): which sound parameter each knob K1-K8 (bank A) and fader F1-F4 (T1-T5) drives in SYNTH mode, among CUTOFF, RESONANCE, ATTACK, RELEASE, DECAY, LFO RATE, LFO > PITCH, GLIDE, LEVEL, PAN, REVERB, CHORUS, DELAY (the CCs the engine understands). These are internal assignments, not MIDI messages sent out. Defaults are the old fixed ones. The editor's MIDI MAP page has a new "SYNTH mode" card.
- **Pad aftertouch** in DAW mode: the pressure of the hardest held pad goes out as channel pressure on the pads' channel (10 by default), when it moves by 2 or more and at most every 10 ms; a 0 when all are let go. Tested on an Elite with MIDI-OX.
- Persistence: a third block in the sounds bank record, **"M2" and 12 bytes** after the "MM" block (`SX_FILE3`); banks of V3.5.3 to V3.5.6 are read as before and take the defaults.
- The FM-1 build is unchanged (hash `b791c8673e01a80d`). Tested on an Elite: favourites, pad colours, your sounds (a saved, modified instrument comes back with its envelope) and a power cycle.

## V3.5.6: the MIDI map of DAW mode (editable)
What the SMK-37 sends in DAW mode (GLO > MIDI > MODE, or `<` and `>` held 1.5 s) can now be changed in the editor's **MIDI MAP** page (SMK-37 editor only): the channel of the keys, of the controls (knobs, faders, wheels, `<` `>`) and of the pads (defaults 1, 1, 10), the CC of each knob (banks A and B: 70-77 and 102-109), of each fader (A and B: 20-23 and 24-27), of the mod wheel (1) and of `<` and `>` (110, 111), and the note of each of the 32 pads (bank A: bottom row 36-43, top row 44-51; bank B: +16). The defaults are what it always sent, so nothing changes if the map is not touched. SYNTH mode is not affected.
- `ED_MIDIMAP` (SMK-37 only): 62 bytes, set when 62 bytes come (every value checked: channels 0-15, the rest 0-127, else refused), always read back. The editor reads the map at each connection and sends each change at once.
- The unit keeps the map with the pad colours, in the sounds bank record: **"MM" and the 62 bytes after the pad colours** (`SX_FILE2`). A bank without them (V3.5.3 to V3.5.5) is read as before and takes the defaults; one with them is read by this version only. A power cycle keeps the map; the editor's DEFAULTS button restores it.
- The FM-1 build is unchanged (hash `b791c8673e01a80d`). Tested on an Elite (MIDI-OX): a changed CC and channel come out in DAW mode, survive a power cycle, DEFAULTS brings back CC 70 / channel 10 for K1 / pad; the user sounds and the pad colours are intact. The Pro package is the same firmware (only the model name it reports differs).

## V3.5.4: the song changes its parts when a track has a slow DIV
A track with DIV 1/2, 1/4 or 1/8 never took the song's changes of pattern at a slow tempo: the change waits for a block that ends a whole DIV step after the bar line, and at 35 BPM a block is a little over one tick, so the song stayed on its first patterns (found with a 149-bar song packed 4 times tighter, DIV 1/4: 20 minutes of simulated play, no change). `seq/seq.c`, SMK-37 only (`#ifdef BOARD_SMK37`: the FM-1 firmware is byte for byte the same, hash `b791c8673e01a80d`): the change happens when the block ends on or after the bar line (`c <= lb`). Checked in the sequencer on the PC (the song then passes all its parts), `make test`, `smk_compat_test` 776/0, `flashmap_test`, and the emulator's flash check (0 outside the allowed windows). Known, not changed: the delay's time follows the tempo and glides, so its echoes bend in pitch while the tempo changes (a version that crossfades does not fit the firmware's RAM: 8 bytes in the low RAM, about 200 in the application's).

## V3.5.3: MIDI on the TRS jack really works; clock out without a computer
- The TRS MIDI OUT (UART1 TX on PC7) sent nothing up to V3.5.2: `smk_trs_poll` waited for the transmit-pending flag before the first byte, and the flag only rises after a byte has gone. It now sends the first byte at once and waits for the flag only for the next ones (`hal/smk37/uart.c`). Confirmed on an Elite with the other end an FM-1's TRS MIDI IN.
- The clock out (CLOCK = OUT, SYNC INT) used to run only with a computer on USB. On the SMK-37 it now runs always (`CLK_PORT_READY` in `fw/main.c`), so the clock, START and STOP reach the TRS jack, and USB too when a host is there. The screen says "CLOCK ON USB + TRS". Two units: the SMK-37 as master (GLO > MIDI 2 > CLOCK OUT), an FM-1 as follower (GLO > SYSTEM > SYNC EXT, cable from the SMK-37's jack to the FM-1's MIDI jack; if nothing arrives, the other TRS type). The SMK-37 has no MIDI IN, and the FM-1 build does not send on its jack, so only this direction.
- The FM-1 build is unchanged (hash `b791c8673e01a80d`).

## Editor: project preview (web page, not firmware)
`editor.html` (SMK-37), PROJECTS page: **PREVIEW** reads a project file (.s3p) in the page and shows its tempo, which of the 5 tracks have notes, each track's sound and engine, the patterns used, the notes and the song; nothing is sent. **SEND TO THE SMK-37** on that card puts the previewed file on the keyboard (the same as "file to keyboard"), and the confirmation of "file to keyboard" now also lists the tempo and the sounds. The buttons are named for what they do (saved project to file, file to keyboard, reload saved, project now to file) with a line under each. The reader is `web/src/s3pview.js`, from `app/project.c`'s layout (formats 1 to 17); sound names need the keyboard connected. Nine languages.

Saving a project (or a backup) from the editor now asks for the name and the folder (save dialog in Chrome/Edge; in other browsers it asks the name and downloads).

`editor-fm1.html` (FM-1 editor) now has the same Projects page (preview, SEND TO THE FM-1, clearer buttons, save asks name and folder) and an SMK-37 button at the top that opens the SMK-37 editor (the SMK-37 editor already had an FM-1 button). Web only.

Editors (SMK-37 and FM-1), PROJECTS page: **MIDI FILE TO PROJECT** turns a .mid into a project in the preview, in the page (`web/src/midi2s3p.js`; written as project format 2, checked with the firmware's own loader): channel 10 is the drums (GM drums onto the 16 pads), the 4 busiest other channels the tracks, tempo and time signature read, the song cut into patterns (repeats shared; up to 64 bars, 8 patterns a track, 128 notes a pattern, with a warning for what does not fit). Web only.

MIDI FILE TO PROJECT, update: a long song (over 64 bars) is packed 2, 4 or 8 times tighter and every track's DIV is set to 1/2, 1/4 or 1/8, with the song's bar numbers multiplied the same, so it fits whole and plays at the MIDI's own tempo (the first build of this update raised the tempo instead, wrongly; replaced the same day); a dense song is cut into patterns by the number of notes (up to 128 a pattern) instead of equal bars. The project is written as format 7. SEND from the preview also turns the keyboard's song mode on when the project has a song (the mode is not kept in a project file). Web only.
