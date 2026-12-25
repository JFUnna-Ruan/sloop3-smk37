"""Standard MIDI files of the five studio lessons, to hear the patterns with any player (General MIDI sounds, not the SMK-37's).

    python3 tools/lessons_midi.py OUTDIR

The notes are the ones written in the lessons: magic keys in C minor ([w:5] = C, [w:10] = A flat, [w:8] = F, [w:9] = G ...),
drum pads on the 16-step grid, chords one per beat. Filter, swing, DUCK and wobble are not in a MIDI file.
"""
import os
import struct
import sys

TPQ = 480
ST = TPQ // 4                      # one grid step = a 16th note

# [w:n] -> semitones above the home C of the track (C minor scale; w5 is the home note)
SCALE = {1: -7, 2: -5, 3: -4, 4: -2, 5: 0, 6: 2, 7: 3, 8: 5, 9: 7, 10: 8, 11: 10, 12: 12}
CHORD = {5: (0, 3, 7), 10: (-4, 0, 3), 8: (-7, -4, 0), 9: (-5, -2, 2)}        # Cm, A flat, Fm, Gm (w5, w10, w8, w9)
PROG = [5, 10, 8, 9]
D = dict(kick=36, snare=38, clap=39, hat=42, ohat=46, rim=37, shaker=82, ride=51)


def vlq(n):
    out = [n & 0x7F]
    n >>= 7
    while n:
        out.append((n & 0x7F) | 0x80)
        n >>= 7
    return bytes(reversed(out))


class Track:
    def __init__(self, name, ch, prog=None):
        self.ev = []                 # (tick, order, bytes)
        self.ch = ch
        self.ev.append((0, 0, b'\xFF\x03' + vlq(len(name)) + name.encode()))
        if prog is not None:
            self.ev.append((0, 1, bytes([0xC0 | ch, prog])))

    def note(self, t, n, dur, vel=90):
        self.ev.append((t, 3, bytes([0x90 | self.ch, n, vel])))
        self.ev.append((t + max(dur, 20) - 10, 2, bytes([0x80 | self.ch, n, 0])))

    def data(self):
        body, last = b'', 0
        for t, _, b in sorted(self.ev, key=lambda e: (e[0], e[1])):
            body += vlq(t - last) + b
            last = t
        body += vlq(0) + b'\xFF\x2F\x00'
        return b'MTrk' + struct.pack('>I', len(body)) + body


def midi(path, bpm, tracks):
    t0 = Track('tempo', 0)
    t0.ev.append((0, 0, b'\xFF\x51\x03' + struct.pack('>I', int(60_000_000 / bpm))[1:]))
    t0.ev.append((0, 0, b'\xFF\x58\x04\x04\x02\x18\x08'))
    allt = [t0] + tracks
    with open(path, 'wb') as f:
        f.write(b'MThd' + struct.pack('>IHHH', 6, 1, len(allt), TPQ))
        for t in allt:
            f.write(t.data())


def drums(tr, bar, rows, vel=None):
    """rows: {drum: [steps 1..16]} ; one bar starting at bar*16 steps"""
    for d, steps in rows.items():
        for s in steps:
            tr.note((bar * 16 + s - 1) * ST, D[d], ST, (vel or {}).get(d, 100))


def bass(tr, bar, notes, root, length=2):
    """notes: {w: [steps]} with the home note at midi `root`"""
    for w, steps in notes.items():
        for s in steps:
            tr.note((bar * 16 + s - 1) * ST, root + SCALE[w], length * ST, 100)


def bass_long(tr, bar, w, root, steps=16):
    tr.note(bar * 16 * ST, root + SCALE[w], steps * ST, 100)


def chord_pulse(tr, bars, root, vel=80):
    """one chord per bar of the progression w5 w10 w8 w9, played on every beat"""
    for b, w in enumerate(bars):
        for beat in range(4):
            for iv in CHORD[w]:
                tr.note((b * 16 + beat * 4) * ST, root + iv, 4 * ST - 20, vel)


def arp(tr, bar0, bars, root, vel=75):
    """UP, 1/16, 2 octaves on the C minor chord (w5)"""
    seq = [root + i for i in (0, 3, 7, 12, 15, 19)]
    for k in range(bars * 16):
        tr.note((bar0 * 16 + k) * ST, seq[k % len(seq)], ST, vel)


def hook(tr, bar, root=60):
    """the starter hook of 'Write a melody': w12 at 1,4 / w11 at 3 / w9 at 7,11 / w10 at 9 / w7 at 12 / w8 at 15"""
    for w, steps in {12: [1, 4], 11: [3], 9: [7, 11], 10: [9], 7: [12], 8: [15]}.items():
        for s in steps:
            tr.note((bar * 16 + s - 1) * ST, root + SCALE[w], 2 * ST, 90)


def make(out):
    os.makedirs(out, exist_ok=True)
    # ---- 1 boom bap, 100 BPM -------------------------------------------------------------
    T = [Track('drums', 9), Track('808 BOOM (bass)', 0, 38), Track('RHODES (chords)', 1, 4), Track('LOFI FLUTE (track 4 arp)', 3, 73), Track('KALIMBA (melody)', 2, 108)]
    for b in range(8):
        drums(T[0], b, dict(kick=[1, 7, 11], snare=[5, 13], hat=list(range(1, 16, 2))), dict(hat=70))
        bass(T[1], b, {5: [1, 7], 3: [11]}, 36, 3)
        hook(T[4], b)
    for rep in (0, 4):                                  # the 4-chord pulse, one chord per bar, on every beat
        for b, w in enumerate(PROG):
            for beat in range(4):
                for iv in CHORD[w]:
                    T[2].note(((rep + b) * 16 + beat * 4) * ST, 60 + iv, 4 * ST - 20, 75)
    arp(T[3], 0, 8, 60, 60)
    midi(os.path.join(out, 'Leccion-1-BoomBap-100bpm.mid'), 100, T)
    # ---- 2 house, 124 BPM ----------------------------------------------------------------
    T = [Track('drums', 9), Track('MONO BASS', 0, 39), Track('RAVE STAB', 1, 62), Track('FM PLUCK (track 4 arp)', 3, 81)]
    for b in range(8):
        drums(T[0], b, dict(kick=[1, 5, 9, 13], clap=[5, 13], ohat=[3, 7, 11, 15], shaker=list(range(1, 17))), dict(shaker=55))
        bass(T[1], b, {5: [3, 7, 11, 15]}, 36, 2)
        for s in (1, 9):
            for iv in (0, 3, 7, 10):
                T[2].note((b * 16 + s - 1) * ST, 60 + iv, 2 * ST, 90)
    arp(T[3], 0, 8, 60, 60)
    midi(os.path.join(out, 'Leccion-2-House-124bpm.mid'), 124, T)
    # ---- 3 acid techno, 130 BPM -----------------------------------------------------------
    T = [Track('drums', 9), Track('ACID 303', 0, 38), Track('RAVE STAB', 1, 62), Track('SUPERSAW (track 4 arp)', 3, 81)]
    for b in range(8):
        drums(T[0], b, dict(kick=[1, 5, 9, 13], clap=[5, 13], ohat=[3, 7, 11, 15], rim=[4, 11, 14]))
        bass(T[1], b, {5: [1, 3, 4, 7, 9, 11, 15], 12: [6, 14], 11: [12, 16]}, 36, 1)
        for s in (1, 7, 11):
            for iv in (0, 3, 7, 10):
                T[2].note((b * 16 + s - 1) * ST, 60 + iv, 2 * ST, 90)
    arp(T[3], 0, 8, 60, 60)
    midi(os.path.join(out, 'Leccion-3-AcidTechno-130bpm.mid'), 130, T)
    # ---- 4 dubstep, 140 BPM ---------------------------------------------------------------
    T = [Track('drums', 9), Track('WOBBLE (bass, no wobble in MIDI)', 0, 38), Track('DARK STR (chords)', 1, 48), Track('SYNC LEAD (track 4 arp)', 3, 81)]
    for b in range(8):
        drums(T[0], b, dict(kick=[1, 11], snare=[9], hat=list(range(1, 16, 2)), ohat=[16]), dict(hat=70))
        T[1].note(b * 16 * ST, 24 + SCALE[5], 8 * ST, 110)
        T[1].note((b * 16 + 8) * ST, 24 + SCALE[3], 4 * ST, 110)
        T[1].note((b * 16 + 12) * ST, 24 + SCALE[4], 4 * ST, 110)
    for rep in (0, 4):                                  # [w:5] on steps 1-8, [w:8] on steps 9-16, one step = one beat
        for beat in range(16):
            w = 5 if beat < 8 else 8
            for iv in CHORD[w]:
                T[2].note((rep * 16 + beat * 4) * ST, 60 + iv, 4 * ST - 20, 70)
    arp(T[3], 0, 8, 60, 60)
    midi(os.path.join(out, 'Leccion-4-Dubstep-140bpm.mid'), 140, T)
    # ---- 5 drum & bass, 174 BPM: the whole song 1-2-3-4-2-3 (4 bars each) ----------------------
    T = [Track('drums', 9), Track('REESE (bass)', 0, 39), Track('WARM PAD (chords)', 1, 89), Track('GLASS BELL (melody)', 2, 98), Track('PWM LEAD (track 4 arp)', 3, 80)]
    parts = {1: 'drums pad', 2: 'drums pad bass', 3: 'drums pad bass melody arp', 4: 'pad'}
    for sec, name in enumerate([1, 2, 3, 4, 2, 3]):
        use = parts[name].split()
        for b in range(4):
            bar = sec * 4 + b
            if 'drums' in use:
                drums(T[0], bar, dict(kick=[1, 11], snare=[5, 13], hat=list(range(1, 16, 2)), shaker=list(range(2, 17, 2))), dict(hat=70, shaker=50))
            if 'bass' in use:
                bass_long(T[1], bar, [5, 3, 1, 2][b], 36)
            if 'melody' in use:
                hook(T[3], bar)
            for beat in range(4):
                for iv in CHORD[PROG[b]]:
                    T[2].note((bar * 16 + beat * 4) * ST, 60 + iv, 4 * ST - 20, 70)
        if 'arp' in use:
            arp(T[4], sec * 4, 4, 60, 60)
    midi(os.path.join(out, 'Leccion-5-DrumAndBass-174bpm.mid'), 174, T)


if __name__ == '__main__':
    make(sys.argv[1] if len(sys.argv) > 1 else 'midi')
