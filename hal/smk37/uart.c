/* SPDX-License-Identifier: GPL-3.0-only
 * TRS MIDI on the SMK-37. The FM-1's TRS MIDI IN driver (pin PH8) stays switched off here: PH8 is a key-matrix return line on
 * the SMK-37 (listening to it, or driving it, would disturb the matrix). The jack is a MIDI OUT: UART1 TX on PC7, 31250 baud,
 * no interrupts, one byte at a time from the panel tick (smk_trs_put queues, smk_trs_poll, called by panel_tick, sends).
 * The set-up is the stock firmware's as SLOOP Pro (isod89/sloop-pro, firmware/hal/smk_uart_tx.h, GPL-3.0) uses it; the kit
 * (fm1-to-smk37 docs/01 section 9) calls it "analysis, unconfirmed on a unit". PC7 is free on the SMK (the FM-1's LCD CS). */
#include "../fm1/uart.h"
#include "smk_ui.h"
#define TRS_N 64u                                          /* bytes; a byte that does not fit is dropped (never blocks) */
static uint8_t ring[TRS_N]; static volatile uint8_t head, tail;
static uint8_t up, busy;
#if !__STDC_HOSTED__
#define UT1_CON0 (*(volatile uint32_t *)0x12100u)
#define UT1_CON1 (*(volatile uint32_t *)0x12104u)
#define UT1_BAUD (*(volatile uint32_t *)0x12108u)
#define UT1_BUF  (*(volatile uint8_t *)0x1210Cu)
#define CLK_CON1 (*(volatile uint32_t *)0x10010u)          /* [11:10] the UART clock: 1 = PLL48M */
#define IOMAP3   (*(volatile uint32_t *)0x51028u)          /* UT1: bit 7 fixed IO, [23:20] the TX output (stock: 1) */
#define PC_OUT   (*(volatile uint32_t *)0x50080u)
#define PC_DIR   (*(volatile uint32_t *)0x50088u)
#define PC_DIE   (*(volatile uint32_t *)0x5008Cu)
#define PC_PU    (*(volatile uint32_t *)0x50090u)
#define PC_PD    (*(volatile uint32_t *)0x50094u)
#define PC7      (1u << 7)
void trs_midi_open(void)
{
    UT1_CON0 = 0x3400u; UT1_CON1 = 0;                      /* off, pendings cleared */
    CLK_CON1 = (CLK_CON1 & ~(3u << 10)) | (1u << 10);
    IOMAP3 &= ~0x80u; IOMAP3 = (IOMAP3 & ~0xF00000u) | 0x100000u;
    PC_PU |= PC7; PC_PD |= PC7; PC_OUT &= ~PC7; PC_DIR &= ~PC7; PC_DIE |= PC7;
    UT1_BAUD = 48000000u / 31250u / 4u - 1u;               /* 383 */
    __asm__ volatile("csync" ::: "memory");
    UT1_CON0 |= 1u;                                        /* enabled, transmit only */
    __asm__ volatile("csync" ::: "memory");
    head = tail = 0; up = 1; busy = 0;
}
void smk_trs_poll(void)                                    /* from the panel tick (RAM) */
{
    if (!up || head == tail) return;                       /* nothing */
    if (busy) { if (!(UT1_CON0 & 0x8000u)) return; busy = 0; }   /* the last byte not gone yet (TPND is 0 until a first byte has gone: no byte, no wait) */
    UT1_CON0 |= 0x2000u;                                   /* clear TPND */
    UT1_BUF = ring[tail]; tail = (uint8_t)((tail + 1u) % TRS_N); busy = 1;
    __asm__ volatile("csync" ::: "memory");
}
#else
void trs_midi_open(void) { head = tail = 0; up = 1; }
void smk_trs_poll(void) { }
#endif
void smk_trs_put(const uint8_t *m, int n)
{
    if (!up) return;
    for (int i = 0; i < n; i++) {
        uint8_t h = (uint8_t)((head + 1u) % TRS_N);
        if (h == tail) return;                             /* full: drop the rest of this message */
        ring[head] = m[i]; head = h;
    }
}
int trs_midi_byte(void) { return -1; }
uint32_t trs_midi_count(void) { return 0; }
