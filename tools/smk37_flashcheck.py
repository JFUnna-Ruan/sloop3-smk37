#!/usr/bin/env python3
"""SMK-37: reads fm1-emu's FM1_FLASH_TRACE (stderr lines "flash cmd 20 addr 0c2000 bytes 4") and fails if the firmware
erased or programmed anything outside the two windows core/flashmap.h allows on the SMK-37 (BOARD_SMK37):
0x9D000..0xC0000 and 0xC2000..0xEA000.  Boot, BTIF, USRTRIM (the factory calibration), the stock resources and key_mac
are never inside them.   FM1_FLASH_TRACE=1 fm1-emu --fwsc X.fwsc ... 2>&1 | tools/smk37_flashcheck.py"""
import re, sys
WINDOWS = [(0x9D000, 0xC0000), (0xC2000, 0xEA000)]   # (3.5.10: 0xBB000-0xBFFFF is the update's staging area)
PROTECTED = [(0x00000, 0x04000, "boot"), (0xC0000, 0xC1000, "BTIF"), (0xC1000, 0xC2000, "USRTRIM"),
             (0xF4000, 0xFE000, "USR resources"), (0xFF000, 0x100000, "key_mac")]
def ok(a, e): return any(lo <= a and e <= hi for lo, hi in WINDOWS)
def name(a, e):
    return ", ".join(n for lo, hi, n in PROTECTED if a < hi and e > lo) or "outside the windows"
def main(lines):
    erases = progs = bad = seen = 0
    for l in lines:
        m = re.match(r"flash cmd ([0-9a-f]{2}) addr ([0-9a-f]+) bytes (\d+)", l.strip())
        if not m: continue
        seen += 1
        cmd, addr, n = int(m[1], 16), int(m[2], 16), int(m[3])
        if cmd == 0x20: a, e, what = addr & ~0xFFF, (addr & ~0xFFF) + 0x1000, "erase 4K"; erases += 1
        elif cmd == 0xD8: a, e, what = addr & ~0xFFFF, (addr & ~0xFFFF) + 0x10000, "erase 64K"; erases += 1
        elif cmd == 0x52: a, e, what = addr & ~0x7FFF, (addr & ~0x7FFF) + 0x8000, "erase 32K"; erases += 1
        elif cmd in (0xC7, 0x60): a, e, what = 0, 0x100000, "CHIP ERASE"; erases += 1
        elif cmd == 0x02 and n > 4: a, e, what = addr, addr + n - 4, "program"; progs += 1
        else: continue
        if not ok(a, e):
            bad += 1; print(f"FORBIDDEN {what} {a:06x}..{e:06x}: {name(a, e)}")
    if not seen:
        print("smk37_flashcheck: no flash commands in the trace: the emulator did not run (or FM1_FLASH_TRACE was off)"); return 2
    print(f"smk37_flashcheck: {erases} erases, {progs} programs, {bad} outside the allowed windows")
    return 1 if bad else 0
if __name__ == "__main__":
    sys.exit(main(sys.stdin if len(sys.argv) < 2 else open(sys.argv[1])))
