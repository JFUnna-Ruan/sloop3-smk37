# Ideas to study (SMK-37)

Not promised, not scheduled. Ideas from users, kept here so they are not lost.

## A visual way to set patterns per track on the keyboard
Suggested by a user (Dec 2026), thinking of Propellerhead ReBirth: see and set which pattern each track plays, independently, in one view.

- Today: the web editor's ARRANGER tab shows the tracks as rows with their patterns per bar (drag, copy, section labels). On the keyboard there is no such view.
- Smaller first step to consider: show each track's pattern on the SONG screen.
- A full pattern view on the keyboard would be a bigger screen job.

## Considered and left as it is
- One fader per track for the volume: there are 5 tracks and 4 faders, so FADER BANK keeps stepping through the tracks (T1 to T5), each with the same four controls (LEVEL, FILTER, REVERB, DELAY).

## Ideas from comparing with another SMK-37 firmware (Oscuro, changelog of Dec 2026)
Only ideas, written from its public changelog (https://kartun83.github.io/oscuro-firmware/changelog/). Oscuro is closed source (its licence is "All rights reserved", no source published, no modification or reverse engineering allowed). Nothing of its code or binaries was looked at and none must be: only ideas from its public changelog are taken. Sizes are guesses.

- **Mapping files for DAWs (small).** Ready-made controller scripts or mapping files for Bitwig, Reaper, Ableton or FL Studio that match DAW mode's default map (knobs, faders, pads, the panel buttons' CCs). Documentation and files only, no firmware change.
- **DAW feedback on the screen (large).** A Mixer or Device screen on the keyboard that follows the DAW. Needs messages from the DAW to the keyboard (USB MIDI) and a protocol both sides know.
- **Arpeggiator, a gate per step (medium).** Step windows with their own gate length.
- **Strum and humanize (small to medium).** A small random timing and velocity change, and a strum for chords.
- **Euclidean fill for steps (small to medium).** Fill a pattern from "hits in N steps".
- **Tune A4 (small).** A reference pitch setting (for example 427 to 453 Hz).
- **MIDI Thru (small to medium).** Send what comes in by USB out of the TRS jack.
- **Check first:** what the harmony and chord code already covers, before adding a "harmony helper" or comping rhythms.
- **Bluetooth MIDI or clock (unknown, risky).** The unit has Bluetooth, but this firmware does not use it. The Bluetooth pairing region of the flash (`0xC0000-0xC0FFF`) is one we never write. It would need the radio's interface to be understood first. Not a near-term idea.
- **Not possible here:** a TRS MIDI input on the SMK-37 (the jack is output only, see `01-hardware.md` in the port kit).
