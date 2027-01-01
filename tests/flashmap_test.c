/* SPDX-License-Identifier: GPL-3.0-only
 * core/flashmap.h: on the SMK-37 (-DBOARD_SMK37) the firmware may write only its two windows, and not one byte of the
 * unit's own ranges (boot, BTIF, USRTRIM, stock resources, key_mac); every object it writes is inside them and the
 * objects do not overlap. On the FM-1 the guard is open and the map is SLOOP 3's. Every 4 KB sector of the 1 MiB. */
#include <stdio.h>
#include "../core/flashmap.h"
#include "../app/store.h"
#include "../app/xbank.h"
#include "../engine/sample.h"
static int bad;
#define CHECK(c, ...) do { if (!(c)) { printf("FAIL: " __VA_ARGS__); printf("\n"); bad++; } } while (0)
int main(void)
{
#ifdef BOARD_SMK37
    static const struct { uint32_t lo, hi; const char *what; } P[] = {
        { 0x00000u, 0x04000u, "boot" }, { 0xC0000u, 0xC1000u, "BTIF" }, { 0xC1000u, 0xC2000u, "USRTRIM (calibration)" },
        { 0xF4000u, 0xFE000u, "USR stock resources" }, { 0xFE000u, 0xFF000u, "unlisted" }, { 0xFF000u, 0x100000u, "key_mac" },
        { 0x04000u, 0x9D000u, "app area (the update loader's)" }, { 0xEA000u, 0xF4000u, "outside the sample window" } };   /* (3.5.10) the update staging 0xBB000-0xBFFFF is writable by design, up to BTIF */
    for (uint32_t s = 0; s < 0x100000u; s += 0x1000u) {                      /* every sector, erase and a page program */
        int hit = 0; for (unsigned i = 0; i < sizeof P / sizeof *P; i++) if (s >= P[i].lo && s < P[i].hi) { hit = 1;
            CHECK(!fm_write_ok(s, 4096u), "sector %05X (%s) is writable", s, P[i].what);
            CHECK(!fm_write_ok(s, 256u), "page %05X (%s) is writable", s, P[i].what); }
        if (!hit) CHECK(fm_write_ok(s, 4096u), "sector %05X is in a window but refused", s);
    }
    CHECK(!fm_write_ok(0xBF000u, 0x2000u), "a write crossing the end of the update window into BTIF");
    CHECK(!fm_write_ok(0x9C000u, 0x2000u), "a write crossing the start of the update window from the app area");
    CHECK(fm_write_ok(0xBF000u, 0x1000u) && fm_write_ok(0xBB000u, 0x1000u), "the update window's first and last sectors");
    CHECK(!fm_write_ok(0xE9000u, 0x2000u), "a write crossing the end of the sample window");
    CHECK(!fm_write_ok(0xFFFFFFF0u, 0x20u), "an address that wraps");
    CHECK(fm_write_ok(0xC2000u, 4096u) && fm_write_ok(0xE9000u, 4096u), "the window's first and last sectors");
#else
    for (uint32_t s = 0; s < 0x100000u; s += 0x1000u) CHECK(fm_write_ok(s, 4096u), "FM-1 guard must stay open");
    CHECK(STORE_BASE == 0x7A000u && STORE_SOUNDS_AT == 0x95000u && XB_FM6_AT == 0x78000u && XB_SYN_AT == 0x79000u, "FM-1 map changed");
    CHECK(SMP_NUSR == 4 && FM_PLAIN_FROM == 0x93000u, "FM-1 sample map changed");
#endif
    /* every object the firmware writes, in order, none overlapping (both boards) */
    uint32_t slot[] = { FM_USR_AT_LIST };
    CHECK(sizeof slot / sizeof *slot == SMP_NUSR, "slot list and SMP_NUSR disagree");
    for (int k = 0; k < SMP_NUSR; k++) {
        CHECK(fm_write_ok(slot[k], SMP_USR_SIZE), "slot %d [%05X, +%X) refused", k, slot[k], SMP_USR_SIZE);
        CHECK(slot[k] % 0x1000u == 0 && SMP_USR_SIZE % 0x1000u == 0, "slot %d not sector aligned", k);
        for (int j = k + 1; j < SMP_NUSR; j++) CHECK(slot[k] + SMP_USR_SIZE <= slot[j] || slot[j] + SMP_USR_SIZE <= slot[k], "slots %d and %d overlap", k, j);
        CHECK(slot[k] >= FM_PLAIN_FROM, "slot %d below the clear window", k);
    }
    CHECK(fm_write_ok(XB_FM6_AT, 0x1000u) && fm_write_ok(XB_SYN_AT, 0x1000u), "banks refused");
    CHECK(fm_write_ok(STORE_BASE, 2u * STORE_PBANK) && fm_write_ok(STORE_SOUNDS_AT, 0x2000u), "store refused");
    CHECK(XB_SYN_AT == XB_FM6_AT + 0x1000u && STORE_BASE >= XB_SYN_AT + 0x1000u, "objects out of order");
    CHECK(STORE_BASE + 2u * STORE_PBANK <= STORE_SOUNDS_AT, "the banks run into the user sounds");
    printf(bad ? "flashmap_test: %d FAILED\n" : "flashmap_test: OK\n", bad);
    return bad != 0;
}
