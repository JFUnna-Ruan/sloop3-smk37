/* SPDX-License-Identifier: GPL-3.0-only
 * The SMK-37's registers and wiring, as facts (fm1-to-smk37 docs/01-hardware.md). Self-contained: it does not include
 * hal/fm1/fm1.h (whose LCD_* / KEY_* names are the FM-1's wiring). With -DSMK_MOCK every register access goes to
 * smk_mock_reg() so the PC test (tests/smk_hw_test.c) can model the chip's side of each access. */
#pragma once
#include <stdint.h>
#ifdef SMK_MOCK
extern uint32_t *smk_mock_reg(uintptr_t a);
#define SMKR(a) (*smk_mock_reg((uintptr_t)(a)))
#define SMK_DMA_PTR(p) smk_mock_dma_ptr(p)             /* a host pointer does not fit a 32-bit register */
extern uint32_t smk_mock_dma_ptr(const void *p);
#else
#define SMKR(a) (*(volatile uint32_t *)(uintptr_t)(a))
#define SMK_DMA_PTR(p) ((uint32_t)(uintptr_t)(p))
#endif

enum { PA, PB, PC, PD, PE, PF, PG, PH };
#define SMK_G(p, off) SMKR(0x50000u + 0x40u * (p) + (off))
#define SMK_G_OUT 0x00u
#define SMK_G_IN  0x04u
#define SMK_G_DIR 0x08u                      /* 1 = input */
#define SMK_G_DIE 0x0Cu
#define SMK_G_PU  0x10u
#define SMK_G_PD  0x14u
#define SMK_IOMAP_CON1 SMKR(0x51020u)        /* bit 4: SPI1 group (0 = A: the LCD; 1 = B: the pad LEDs); bits 17..16: SPI2 group (2 = C) */

/* timer 0 (the same as the FM-1) */
#define SMK_T0_CON SMKR(0x10400u)
#define SMK_T0_CNT SMKR(0x10404u)
#define SMK_T0_PRD SMKR(0x10408u)

/* SPI1: the display (group A) and the pad LEDs (group B) */
#define SMK_SPI1_CON  SMKR(0x11D00u)         /* bit 0 on, bit 12 RX, bit 14 clear done, bit 15 done */
#define SMK_SPI1_BAUD SMKR(0x11D04u)
#define SMK_SPI1_BUF  SMKR(0x11D08u)
#define SMK_SPI1_ADR  SMKR(0x11D0Cu)
#define SMK_SPI1_CNT  SMKR(0x11D10u)
/* SPI2: the 595 chain (group C). Same layout as SPI1 (UNVERIFIED for the done / clear bits: the doc gives CON 0x4020, BAUD 5) */
#define SMK_SPI2_CON  SMKR(0x11E00u)
#define SMK_SPI2_BAUD SMKR(0x11E04u)
#define SMK_SPI2_ADR  SMKR(0x11E0Cu)
#define SMK_SPI2_CNT  SMKR(0x11E10u)

/* the display: CS PC8 (low active), D/C PB5, CLK PB6, MOSI PB7; no reset, no backlight pin */
#define SMK_LCD_CS_P PC
#define SMK_LCD_CS_N 8
#define SMK_LCD_DC_P PB
#define SMK_LCD_DC_N 5
#define SMK_LCD_CLK_N 6                      /* PB6 */
#define SMK_LCD_MOSI_N 7                     /* PB7 */
#define SMK_LED_MOSI_P PC                    /* the pad LEDs' data: PC10 = SPI1 MOSI, group B */
#define SMK_LED_MOSI_N 10

/* the 595 chain: CLK PA3, MOSI PA4 (SPI2 group C), latch PA1 (high after each shift), output enable PA0 (held low) */
#define SMK_LATCH_N 1
#define SMK_OE_N 0
/* the matrix's return lines, row 0..7 (low = closed, pull-ups) */
#define SMK_ROW_PIN_COUNT 8
/* the button LED commons on the second USB PHY's pads: bit 17 group 0, bit 18 group 1, low = on; keep | 0x1000F */
#define SMK_COMMON_REG SMKR(0x16A0Cu)
#define SMK_COMMON_KEEP 0x1000Fu

/* the SAR ADC (10 bits): CON = 0x400D | ch << 8, then bit 4 (enable), then bit 6 (start); done: bit 7. Bit 14 of 0x11900 is cleared first */
#define SMK_ADC_CON  SMKR(0x13100u)
#define SMK_ADC_RES  SMKR(0x13104u)
#define SMK_WLA_CON0 SMKR(0x11900u)

/* the timer interrupt (irq.c): 10 kHz here (6 MHz / 600), 4 kHz on the FM-1 */
#define SMK_TICK_HZ 10000u
