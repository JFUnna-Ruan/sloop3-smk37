/* SPDX-License-Identifier: GPL-3.0-only
 * The SMK-37's panel scan, the chip side. Runs from the 10 kHz interrupt, so it and smk_logic.c must be in RAM (they are:
 * not in fw/ram.ld's .xtext list; tools/xipcheck.py checks it). Written from docs/01-hardware.md sections 5 and 6. */
#include "smk_hw.h"
#include "smk_regs.h"

#ifdef SMK_MOCK
static smk_t S;
#else
static smk_t S __attribute__((section(".lowbss")));    /* (smk_init clears it all, before the tick runs; the CPU only: no DMA reads it) */
#endif
static uint32_t word_buf;                     /* the 4 bytes of the word on their way (little-endian in memory) */
static uint32_t late;
static int shifted_once;

smk_t *smk_hw_state(void) { return &S; }
uint32_t smk_hw_late(void) { return late; }

static void pin_in(int p, int n, int pull)
{
    SMK_G(p, SMK_G_DIR) |= 1u << n;
    if (pull) { SMK_G(p, SMK_G_DIE) |= 1u << n; SMK_G(p, SMK_G_PU) |= 1u << n; SMK_G(p, SMK_G_PD) &= ~(1u << n); }
    else { SMK_G(p, SMK_G_DIE) &= ~(1u << n); SMK_G(p, SMK_G_PU) &= ~(1u << n); SMK_G(p, SMK_G_PD) &= ~(1u << n); }   /* analog */
}
static void pin_out(int p, int n, int level)
{
    if (level) SMK_G(p, SMK_G_OUT) |= 1u << n; else SMK_G(p, SMK_G_OUT) &= ~(1u << n);
    SMK_G(p, SMK_G_DIR) &= ~(1u << n);
}

static void commons(int group)                 /* low = group on */
{
    uint32_t v = (SMK_COMMON_REG & ~(3u << 17)) | SMK_COMMON_KEEP;
    v |= group == 0 ? (1u << 18) : (1u << 17);
    SMK_COMMON_REG = v;
}
void smk_hw_dark(void)                          /* with the tick stopped (irq_off): every column deselected, the commons off */
{
    SMK_COMMON_REG = (SMK_COMMON_REG | SMK_COMMON_KEEP | (3u << 17));
    word_buf = 0xFFFFFFFFu; SMK_SPI2_CON |= 1u << 14;
    SMK_SPI2_ADR = SMK_DMA_PTR(&word_buf); SMK_SPI2_CNT = 4;
    for (int n = 0; n < 1000 && !(SMK_SPI2_CON & (1u << 15)); n++) { }
    SMK_SPI2_CON |= 1u << 14;
    SMK_G(PA, SMK_G_OUT) |= 1u << SMK_LATCH_N; SMK_G(PA, SMK_G_OUT) &= ~(1u << SMK_LATCH_N);
    shifted_once = 0;
}

void smk_hw_init(const smk_cal *cal)
{
    smk_init(&S, cal);
    /* the matrix's return lines: PA2, PA5, PA6, PA7, PA9, PH6, PH8, PH9, inputs with pull-ups. PH8 is a MIDI pin on the FM-1: here an input */
    pin_in(PA, 2, 1); pin_in(PA, 5, 1); pin_in(PA, 6, 1); pin_in(PA, 7, 1); pin_in(PA, 9, 1);
    pin_in(PH, 6, 1); pin_in(PH, 8, 1); pin_in(PH, 9, 1);
    /* the analog inputs: PA8 (mux A, ch 1), PC9 (mux B, ch 8), PA10 (mux C, ch 2): input buffer off, no pulls. PB1 is never touched */
    pin_in(PA, 8, 0); pin_in(PC, 9, 0); pin_in(PA, 10, 0);
    /* the chain: output enable low, latch low, CLK PA3 and MOSI PA4 on SPI2 group C */
    pin_out(PA, SMK_OE_N, 0); pin_out(PA, SMK_LATCH_N, 0); pin_out(PA, 3, 0); pin_out(PA, 4, 0);
    SMK_IOMAP_CON1 = (SMK_IOMAP_CON1 & ~(3u << 16)) | (2u << 16);
    SMK_SPI2_CON = 0x4020u; SMK_SPI2_BAUD = 5; SMK_SPI2_CON |= 1u;
    SMK_COMMON_REG = SMK_COMMON_REG | SMK_COMMON_KEEP | (3u << 17);            /* both commons off until the first frame */
    word_buf = 0xFFFFFFFFu; shifted_once = 0; late = 0;
}

static uint8_t rows_read(void)                 /* bit r: return line r closed (read low) */
{
    uint32_t a = SMK_G(PA, SMK_G_IN), h = SMK_G(PH, SMK_G_IN), v = 0;
    v |= ((a >> 2) & 1u) << 0; v |= ((a >> 5) & 1u) << 1; v |= ((a >> 6) & 1u) << 2; v |= ((a >> 7) & 1u) << 3; v |= ((a >> 9) & 1u) << 4;
    v |= ((h >> 6) & 1u) << 5; v |= ((h >> 8) & 1u) << 6; v |= ((h >> 9) & 1u) << 7;
    return (uint8_t)(~v);
}
static int adc_result(void)                    /* the last conversion, or -1 if it did not finish */
{
    if (!(SMK_ADC_CON & (1u << 7))) return -1;
    return (int)(SMK_ADC_RES & 0x3FFu);
}
static void adc_start(int ch)
{
    SMK_WLA_CON0 &= ~(1u << 14);               /* as the stock firmware does before a conversion */
    SMK_ADC_CON = 0x400Du | ((uint32_t)ch << 8);
    SMK_ADC_CON |= 1u << 4;
    SMK_ADC_CON |= 1u << 6;
}

void smk_hw_tick(void)
{
    /* 1. the return lines and the last conversion: both belong to what was latched before this tick */
    smk_rows_in(&S, rows_read());
    if (smk_adc_pending(&S)) smk_adc_in(&S, adc_result());
    /* 2. the word shifted last tick goes to the outputs: its common with it */
    if (shifted_once) {
        if (!(SMK_SPI2_CON & (1u << 15))) late++;                              /* (the transfer should be long done: 3 us of 100) */
        SMK_SPI2_CON |= 1u << 14;
        commons(S.cur_group);
        SMK_G(PA, SMK_G_OUT) |= 1u << SMK_LATCH_N; SMK_G(PA, SMK_G_OUT) &= ~(1u << SMK_LATCH_N);
    }
    /* 3. the next word: shifted now, latched next tick */
    word_buf = smk_next_word(&S); shifted_once = 1;
    SMK_SPI2_ADR = SMK_DMA_PTR(&word_buf); SMK_SPI2_CNT = 4;
    /* 4. a conversion: it sees the address just latched, and is read next tick (about 40 us later) */
    adc_start(smk_adc_next(&S));
    smk_tick_end(&S);
}
