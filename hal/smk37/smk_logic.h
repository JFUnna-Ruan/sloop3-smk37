/* SPDX-License-Identifier: GPL-3.0-only
 * The SMK-37's panel as pure logic (smk_logic.c): no register is touched here, so the PC tests it (tests/smk_logic_test.c).
 * Facts: fm1-to-smk37 docs/01-hardware.md sections 4 to 6. A 16 x 8 matrix behind four 74HC595 (37 keys with two contacts,
 * 18 buttons, 8 encoders), three 8:1 analog muxes on one 3-bit address (16 pads, 4 faders, 2 wheels, pedal, battery),
 * 16 WS2812 pad LEDs, 19 button LEDs on two multiplexed commons.
 * One step a tick (10 kHz: a frame of 16 columns is 1.6 ms). The caller (panel.c), in this order each tick:
 *   smk_rows_in(rows read) -> smk_adc_in(last conversion) -> [pulse the latch] -> smk_next_word() -> shift it out ->
 *   smk_adc_next() -> start that conversion -> smk_tick_end().
 * A word shifted at tick t is latched at t + 1, so the rows read at tick t belong to the word shifted at t - 2
 * (SMK_ROW_LAG). The mux address of a conversion started at tick t is the one latched at t (SMK_ADC_LAG: UNVERIFIED on a
 * unit; one number to change if pads and faders read their neighbours). */
#pragma once
#include <stdint.h>

#define SMK_NCOL 16
#define SMK_NROW 8
#define SMK_NKEY 37
#define SMK_NBTN 18
#define SMK_NLED 19
#define SMK_NENC 8
#define SMK_NPAD 16
#define SMK_NFADER 4
#define SMK_ROW_LAG 1                    /* (the kit's docs/01 5.2: with this order the codes col << 4 | row apply unchanged: a column is named by the tick its rows are read in, one after the one shifted) */
#define SMK_ADC_LAG 1
#define SMK_PRESS_FRAMES 2
#define SMK_RELEASE_FRAMES 3
/* The encoder decoder is the stock one (docs/01 5.4): it counts only when the last two transitions went the same way, so a
 * movement's first transition, and the first after a reversal, count nothing; the remainder is kept. */
#define SMK_ENC_SIGN (-1)                   /* the history 0x0B, 0x12, 0x2D, 0x34 is clockwise (+), as SLOOP Pro's driver counts on real units */
/* The pad trigger is a drum module's, as SLOOP Pro tuned it on real units (isod89/sloop-pro, firmware/hal/smk_input.h; GPL-3.0):
 * the stock factory tracking (a baseline that only falls, rising to the curve's first point) made pads ever more sensitive
 * and double. Constants here are in readings: a pad is read once every 24 ticks (2.4 ms); SLOOP Pro reads every 1.8 ms, so
 * its mask (~40 ms), peak window and guard fade are scaled to the same milliseconds. */
#define SMK_PAD_BASE0 100                   /* a pad's baseline at start (the stock value): falls at once to the rest */
#define SMK_PAD_PEAKMAX 3                   /* readings from the crossing: the velocity's window (about 7 ms) */
#define SMK_PAD_RELN 4                      /* readings in a row under baseline + threshold / 2: released */
#define SMK_PAD_LOCKN 17                    /* readings (40 ms) after a note-on: no other note from that pad */
#define SMK_PAD_BASEN 6                     /* readings at rest a baseline step (14 ms a count, both ways) */
#define SMK_PAD_FADE 36                     /* the guard fades by 1/36 a reading (it halves in about 60 ms) */
#define SMK_PAD_LEVELS 4                    /* PAD THRESHOLD: LOW, MID (default), HIGH, MAX = 20, 32, 48, 72 above the baseline */
#define SMK_PAD_LEVEL_DEFAULT 1

extern const uint8_t SMK_KEY_C1[SMK_NKEY], SMK_KEY_C2[SMK_NKEY];
extern const uint8_t SMK_BTN_POS[SMK_NBTN], SMK_ENC_POS[SMK_NENC][2];
extern const uint8_t SMK_LED_GROUP[SMK_NLED], SMK_LED_BIT[SMK_NLED];
extern const uint8_t SMK_CHAIN_SLOT[SMK_NPAD];

/* the calibration record at flash 0xC1000 (USRTRIM): READ ONLY, never written */
typedef struct { uint16_t pad[SMK_NPAD][5], key[SMK_NKEY][5], pedal[5]; } smk_cal;
#define SMK_CAL_AT 0xC1000u
#define SMK_CAL_LEN 0x22Cu
void smk_cal_default(smk_cal *c);
int smk_cal_parse(smk_cal *c, const uint8_t *rec, uint32_t n);     /* 0: good and used; -1: not, c untouched */
int smk_curve(const uint16_t t[5], int x);

enum { SMK_EV_KEY_ON = 1, SMK_EV_KEY_OFF, SMK_EV_PAD_ON, SMK_EV_PAD_OFF, SMK_EV_BTN_DOWN, SMK_EV_BTN_UP };
typedef struct { uint8_t type, id, val; } smk_ev;
#define SMK_EVQ 32

typedef struct {
    smk_cal cal;
    uint32_t tick;
    uint8_t raw[SMK_NCOL], deb[SMK_NCOL], cnt[SMK_NCOL][SMK_NROW];
    uint16_t first[SMK_NCOL][SMK_NROW];                       /* (ticks, wrapping: only differences are read) */
    uint8_t kstate[SMK_NKEY]; uint16_t kt1[SMK_NKEY];
    uint64_t keys; uint32_t btns, pads_down, leds;
    uint8_t enc_pend[SMK_NENC], enc_pc[SMK_NENC], enc_st[SMK_NENC], enc_hist[SMK_NENC]; int16_t enc_acc[SMK_NENC];
    int16_t pad_base[SMK_NPAD], pad_peak[SMK_NPAD]; uint16_t pad_vly[SMK_NPAD], pad_rt[SMK_NPAD];
    uint8_t pad_st[SMK_NPAD], pad_low[SMK_NPAD], pad_lock[SMK_NPAD], pad_bc[SMK_NPAD], pad_press[SMK_NPAD], pad_level;
    uint16_t fad_raw[SMK_NFADER][3]; int32_t fad_f[SMK_NFADER]; uint8_t fad_n[SMK_NFADER], fad_out[SMK_NFADER];
    int32_t pitch_c, pitch_lo, pitch_hi; uint16_t pitch_rest_n; uint8_t pitch_init; uint16_t pitch_out;
    int32_t mod_rest, mod_lo; uint8_t mod_init, mod_out;
    uint16_t pedal_raw, batt_raw;
    uint8_t pend, pend_ch, pend_addr, cur_group;
    uint8_t rgb[SMK_NPAD][3]; uint8_t rgb_dirty;
    smk_ev q[SMK_EVQ]; volatile uint8_t qh, qt; uint32_t q_lost;
    uint32_t adc_miss;
} smk_t;

void smk_init(smk_t *s, const smk_cal *cal);                        /* cal 0: the stock defaults */
uint32_t smk_colword(int col, uint16_t led_low, int addr);
void smk_rows_in(smk_t *s, uint8_t rows);
void smk_adc_in(smk_t *s, int raw);                                 /* -1: the conversion did not finish */
uint32_t smk_next_word(smk_t *s);
int smk_adc_next(smk_t *s);                                         /* the ADC channel (1, 8 or 2) to start now */
void smk_tick_end(smk_t *s);
int smk_adc_pending(const smk_t *s);
void smk_pad_level(smk_t *s, int level);                            /* PAD THRESHOLD 0..3 (LOW, MID, HIGH, MAX) */
int smk_ev_pop(smk_t *s, smk_ev *e);
int smk_enc_take(smk_t *s, int e);                                  /* whole clicks since the last call, + clockwise */
int smk_fader(const smk_t *s, int i);                               /* 0..127 */
int smk_pitch(const smk_t *s);                                      /* 0..16383, 8192 at rest */
int smk_mod(const smk_t *s);                                        /* 0..127 */
void smk_led_set(smk_t *s, int led, int on);
void smk_pad_rgb(smk_t *s, int pad, uint8_t r, uint8_t g, uint8_t b);
int smk_pad_frame(smk_t *s, uint8_t out[420]);                      /* the WS2812 frame; 1 if it changed since the last call */

typedef struct { uint8_t cmd, n, d[14]; uint16_t wait_ms; } smk_lcd_step;
extern const smk_lcd_step SMK_LCD_INIT[];
extern const int SMK_LCD_INIT_N;
