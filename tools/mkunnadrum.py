#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
# The SMK-37's factory drum kit UNNADRUM (the owner's own recordings, given to this firmware; assets/kits/unnadrum/NN NAME.wav, 22.05 kHz
# mono 16 bit): the 16 sounds as one user-sample slot image ("FSMP", as the editor's Kit from your samples writes it: IMA ADPCM, one
# zone a sound on its GM note, no pitch, gain 0 dB, the whole length). The firmware reads it in place from the area (engine/sample.c
# smp_factory_set).   tools/mkunnadrum.py assets/kits/unnadrum assets/unnadrum.slot
import glob, os, struct, sys, wave, zlib
GM_IN = [36, 35, 38, 39, 42, 46, 44, 37, 40, 43, 48, 49, 51, 70, 63, 56]       # web/src/files.js
STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253,
        279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660,
        4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767]
IDX = [-1, -1, -1, -1, 2, 4, 6, 8]
def clamp(v, a, b): return a if v < a else b if v > b else v
def ima(x):
    pred = idx = 0; nib = []; st = (0, 0)
    for v in x:
        step = STEP[idx]; d = v - pred; code = 0
        if d < 0: code = 8; d = -d
        vd = step >> 3
        if d >= step: code |= 4; d -= step; vd += step
        if d >= step >> 1: code |= 2; d -= step >> 1; vd += step >> 1
        if d >= step >> 2: code |= 1; vd += step >> 2
        pred = clamp(pred - vd if code & 8 else pred + vd, -32768, 32767); idx = clamp(idx + IDX[code & 7], 0, 88); nib.append(code)
    if len(nib) & 1: nib.append(0)
    return bytes(nib[i] | nib[i + 1] << 4 for i in range(0, len(nib), 2)), st
def main():
    src, out = sys.argv[1], sys.argv[2]
    files = sorted(glob.glob(os.path.join(src, "*.wav")))
    assert len(files) == 16, len(files)
    zones = []; data = bytearray()
    for l, f in enumerate(files):
        w = wave.open(f); assert w.getframerate() == 22050 and w.getsampwidth() == 2 and w.getnchannels() == 1, f
        x = struct.unpack("<%dh" % w.getnframes(), w.readframes(w.getnframes())); n = len(x)
        d, st = ima(x); off = len(data); data += d
        if len(data) & 1: data += b"\0"
        zones.append((off, n, n - 1, n - 1, 32768, GM_IN[l] * 16, st[0], st[1], GM_IN[l], GM_IN[l], 0))
    assert len(data) <= 0x14000 - 512, len(data)
    h = bytearray(480)
    h[0:4] = b"FSMP"; struct.pack_into("<H", h, 4, 1); h[6] = len(zones); h[8:16] = b"UNNADRUM"
    struct.pack_into("<II", h, 16, len(data), zlib.crc32(bytes(data)) & 0xFFFFFFFF)
    for i, z in enumerate(zones):
        struct.pack_into("<IIIIIhhBBBB", h, 32 + 28 * i, *z)
    open(out, "wb").write(bytes(h) + b"\xff" * 32 + bytes(data))
    print(out, 512 + len(data), "bytes,", len(zones), "zones")
main()
