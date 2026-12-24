# Bug fixes (SMK-37)

## Drum pads cut the arpeggio of a held key (fixed)

**Symptom.** Pads as the drum kit (the default), a synth track with ARP on, a key held and the arpeggio sounding:
pressing the pad that sits on the same slot as the held key cut the arpeggio. The pairs were: pad 0 with the 4th white
key (F), pad 1 with G, pad 2 with A, and so on up the 16 white keys. Every other pad worked as usual.

**Cause.** The 27 keys, the 16 pads as the drum kit and the ten outer keys all used the same key slots (0..26) of the
note bookkeeping. A pad hit first released its slot (`key_off`), which took the note of the held key out of the arpeggio.
The ten outer keys had the same overlap with the keys on slots 1, 3, 5, 8, 10, 13, 15, 17, 20 and 22.

**Fix.** The pads and the outer keys have slots of their own (27..42 and 43..52). Only the SMK-37 build changes
(`BOARD_SMK37`): the FM-1 build is identical (`fw.area` SHA-256 prefix `b791c8673e01a80d`).

Found and tested on a real SMK-37 by the project's owner. The Pro and the Elite run the same firmware (they differ in the keys and faders; the two packages only differ in the name the keyboard reports), so the fix is the same for both. The packages and the installer page carry it.
As always: your own risk, make the full flash backup first.
