/* SPDX-License-Identifier: GPL-3.0-only
 * The SMK-37's panel, the chip side (panel.c): the 595 chain by SPI2 DMA, the return lines, the muxed ADC and the button LED
 * commons, one step per smk_hw_tick() (10 kHz, from the timer's interrupt, from RAM). The logic is smk_logic.c. */
#pragma once
#include "smk_logic.h"
void smk_hw_init(const smk_cal *cal);        /* pins, SPI2, the ADC; cal 0: the stock curves. Before the tick starts */
void smk_hw_tick(void);                      /* one scan step (call 10000 times a second) */
smk_t *smk_hw_state(void);
void smk_hw_dark(void);                      /* outputs off (every column deselected, the commons off) */
uint32_t smk_hw_late(void);                  /* informational: ticks that did not see SPI2 "done" (SLOOP Pro never reads that bit: if it counts every tick, SPI2 has no such flag) */
/* board.c: the pad LEDs share SPI1 with the display */
int smk_pad_flush(void);                     /* the pad LEDs' frame sent if it changed and the display is idle; 1: sent. Main loop only */
