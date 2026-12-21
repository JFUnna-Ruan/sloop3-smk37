/* SPDX-License-Identifier: GPL-3.0-only
 * The chip side of the SMK-37's panel for the PC tests (SMK_MOCK): SPI2 DMA into the 595 chain, the latch pulse, the return lines
 * through the GPIO input registers, the ADC, the SPI1 transfers. Included by tests/smk_hw_test.c and tests/smk_compat_test.c. */
#pragma once
/* ---- the chip */
#define NREG 256
static struct { uintptr_t a; uint32_t v; } regs[NREG]; static int nreg;
static const void *dma_p; static uint32_t shifted, latched;
static uint8_t closed[16]; static int padv[16], fadv[4], pitch, mod, pedal, batt;
static unsigned dma_n, latch_n, adc_n, spi1_tx, iomap_bad;
uint32_t smk_mock_dma_ptr(const void *p) { dma_p = p; return 1; }
static uint32_t *slot(uintptr_t a) { for (int i = 0; i < nreg; i++) if (regs[i].a == a) return &regs[i].v; regs[nreg].a = a; regs[nreg].v = 0; return &regs[nreg++].v; }
static int mA[8] = { 1, 2, 3, 0, 4, 7, 5, 6 }, mB[8] = { 9, 10, 11, 8, 12, 15, 13, 14 };
static uint32_t rows_pins_A(void), rows_pins_H(void);
static uint8_t rows_now(void)
{
    uint8_t r = 0; int n = 0;
    for (int c = 0; c < 16; c++) { int bit = c < 8 ? 24 + c : 16 + (c - 8); if (!((latched >> bit) & 1u)) { r |= closed[c]; n++; } }
    return n == 1 ? r : 0;
}
static void sync(void)
{
    uint32_t *cnt = slot(0x11E10);
    if (*cnt) { const uint8_t *b = dma_p; shifted = (uint32_t)b[0] | b[1] << 8 | (uint32_t)b[2] << 16 | (uint32_t)b[3] << 24; *cnt = 0; *slot(0x11E00) |= 1u << 15; dma_n++; }
    uint32_t *cnt1 = slot(0x11D10);
    if (*cnt1) { spi1_tx++; if ((*slot(0x51020) >> 4 & 1u) == 0 && *cnt1 == 420) iomap_bad++; *cnt1 = 0; *slot(0x11D00) |= 1u << 15; }
    static uint32_t pa_prev; uint32_t pa = *slot(0x50000);
    if ((pa & 2u) && !(pa_prev & 2u)) { latched = shifted; latch_n++; }
    pa_prev = pa;
    uint32_t *ac = slot(0x13100);
    if (*ac & (1u << 6)) {
        int ch = (*ac >> 8) & 15, addr = (latched >> 3) & 7, v;
        if (ch == 1) v = padv[mA[addr]]; else if (ch == 8) v = padv[mB[addr]];
        else if (ch == 2) { switch (addr) { case 0: v = fadv[1]; break; case 1: v = fadv[2]; break; case 2: v = fadv[3]; break; case 3: v = fadv[0]; break;
                            case 4: v = pitch; break; case 5: v = mod; break; case 6: v = pedal; break; default: v = batt; } }
        else v = -1;
        if (v >= 0) { *slot(0x13104) = (uint32_t)v; *ac = (*ac & ~(1u << 6)) | (1u << 7); adc_n++; }
        else *ac &= ~(1u << 6);
    }
    *slot(0x50004) = rows_pins_A(); *slot(0x50000 + 0x40 * 7 + 4) = rows_pins_H();
}
static uint32_t rows_pins_A(void)
{
    uint8_t r = rows_now(); uint32_t v = 0xFFFFFFFFu;
    static const int pin[5] = { 2, 5, 6, 7, 9 };
    for (int i = 0; i < 5; i++) if ((r >> i) & 1u) v &= ~(1u << pin[i]);
    return v;
}
static uint32_t rows_pins_H(void)
{
    uint8_t r = rows_now(); uint32_t v = 0xFFFFFFFFu;
    static const int pin[3] = { 6, 8, 9 };
    for (int i = 0; i < 3; i++) if ((r >> (5 + i)) & 1u) v &= ~(1u << pin[i]);
    return v;
}
uint32_t *smk_mock_reg(uintptr_t a) { sync(); return slot(a); }

/* a code col << 4 | row is the spec's: the physical column is the one shifted a step before the column the stock ISR names it by */
static void m_pos(int code, int on) { int c = ((code >> 4) - 1) & 15; if (on) closed[c] |= (uint8_t)(1u << (code & 7)); else closed[c] &= (uint8_t)~(1u << (code & 7)); }
