/* SPDX-License-Identifier: GPL-3.0-only
 * Where the firmware keeps its data in the flash, per board. The FM-1 values are SLOOP 3's own map (unchanged); the
 * SMK-37 values keep every write inside the two windows fm1-to-smk37 (docs/01-hardware.md 2.2) allows a firmware:
 *   0x9D000-0xBAFFF  the store (the stock VM area: its settings are cleared on the first save, as the kit says)
 *   0xBB000-0xBFFFF  (3.5.10) the update's staging area and record (the stock VM's last five sectors), written only by app/ota.c
 *   0xC2000-0xE9FFF  user samples (the stock USRFLASH data)
 * Never written on the SMK-37: 0x0-0x3FFF (boot), 0xC0000-0xC1FFF (BTIF, USRTRIM: the unit's own calibration),
 * 0xF4000-0xFDFFF (stock resources), 0xFF000-0xFFFFF (key_mac). The app area 0x4000-0x9CFFF is the update loader's.
 * Build the SMK-37 with -DBOARD_SMK37. */
#pragma once
#include <stdint.h>

#ifdef BOARD_SMK37
#define FM_XB_FM6_AT   0x9D000u                  /* the FM6 bank, one sector */
#define FM_XB_SYN_AT   0x9E000u                  /* the SYN kits, one sector */
#define FM_STORE_BASE  0x9F000u                  /* the project: two banks of 0xD000 (0x9F000, 0xAC000) */
#define FM_SOUNDS_AT   0xB9000u                  /* the user sounds: two sectors, right after the banks (ends 0xBB000) */
#define FM_USR_AT_LIST 0xC2000u, 0xD6000u        /* the user sample slots: 2 x 0x14000 (the editor's 80 KB) */
#define FM_NUSR        2
#define FM_PLAIN_FROM  0xC2000u                  /* the flash window reads in clear from here (the slots) */
/* the firmware's writable windows [lo, hi): a write [a, e) outside both is refused */
#define FM_OTA_AT      0xBB000u                  /* (3.5.10) the update's staging area: the stock VM's last five sectors; its record is the last page (0xBFF00) */
#define FM_OTA_END     0xC0000u                  /* ... up to BTIF, which it never touches */
#define FM_W_OK(a, e)  ((((a) >= 0x9D000u) && ((e) <= FM_OTA_END)) || (((a) >= 0xC2000u) && ((e) <= 0xEA000u)))
#define FM_SLOOP28     0                         /* no SLOOP 2.8 ever ran here: its addresses are the SMK's own data */
#define FM_KIT_REL     0x78000u                  /* the factory kit UNNADRUM (assets/unnadrum.slot, a user-slot image) after the sample bank (tools/mkfw.py, build_smk37.sh) */
#define FM_BANK_REL    0x49400u                  /* the sample bank's place in the area (tools/mkfw.py BANK_AT, build_smk37.sh): 16 KB after the FM-1's */
#else
#define FM_XB_FM6_AT   0x78000u
#define FM_XB_SYN_AT   0x79000u
#define FM_STORE_BASE  0x7A000u
#define FM_SOUNDS_AT   0x95000u
#define FM_USR_AT_LIST 0xA0000u, 0xB4000u, 0xC8000u, 0xE7000u
#define FM_NUSR        4
#define FM_PLAIN_FROM  0x93000u
#define FM_W_OK(a, e)  (1)
#define FM_SLOOP28     1
#define FM_BANK_REL    0x45400u
#endif

/* immediates only, no table: the flash driver runs from RAM with the window off, and must not read the flash */
static inline int fm_write_ok(uint32_t a, uint32_t n)
{
    uint32_t e = a + n;
    return e >= a && FM_W_OK(a, e);
}

#ifdef BOARD_SMK37
/* compile-time proof that every object the firmware writes lies inside the windows (and in order, not overlapping) */
#define FM_PBANK 0xD000u
_Static_assert(FM_W_OK(FM_XB_FM6_AT, FM_XB_FM6_AT + 0x1000u), "FM6 bank outside the windows");
_Static_assert(FM_W_OK(FM_XB_SYN_AT, FM_XB_SYN_AT + 0x1000u), "SYN kits outside the windows");
_Static_assert(FM_XB_SYN_AT + 0x1000u == FM_STORE_BASE, "banks must follow the SYN sector");
_Static_assert(FM_W_OK(FM_STORE_BASE, FM_STORE_BASE + 2u * FM_PBANK), "project banks outside the windows");
_Static_assert(FM_STORE_BASE + 2u * FM_PBANK == FM_SOUNDS_AT, "the user sounds must follow the banks");
_Static_assert(FM_W_OK(FM_SOUNDS_AT, FM_SOUNDS_AT + 0x2000u), "user sounds outside the windows");
_Static_assert(FM_SOUNDS_AT + 0x2000u == FM_OTA_AT, "the update's staging area must follow the user sounds");
_Static_assert(FM_OTA_END == 0xC0000u, "the update's area ends at BTIF (0xC0000), never beyond");
_Static_assert(FM_W_OK(0xC2000u, 0xC2000u + (uint32_t)FM_NUSR * 0x14000u), "user slots outside the window");
_Static_assert(FM_NUSR * 0x14000u == 0x28000u, "two 80 KB slots fill the sample window exactly");
#endif
