/* SPDX-License-Identifier: GPL-3.0-only
 * The FM-1's panel, ADC and key API (hal/fm1/panel.h, adc.h) answered from the SMK-37's panel, so that fw/main.c runs on
 * both boards with few changes. The layout is SLOOP Pro's (isod89/sloop-pro smk37-port.yaml, GPL-3.0):
 *   buttons: the printed names (PATCH = HOME, CHORD = ENV, NOTE REPEAT = LFO, SCALE = SEL, PARA = EDIT, GLOBE = GLO,
 *            BT = SAVE; FX, ARP, SEQ, SEQ PLAY = PLAY, SEQ REC = REC, OCTAVE -/+); KNOB BANK, FADER BANK, <, > are extras
 *   knobs:   K1 the master volume (a virtual pot, 24 of 1024 a click), K2 SELECT, K3 the track (ALGORITHM), K4 the sound
 *            (PRESETS), K5..K8 the four dials (KNOB 1..4)
 *   keys:    the middle 27 of the 37 (F3..G5) are the FM-1's keys; the pads are the 16 "white keys" as a 1..16 grid in
 *            reading order (top row 1..8): steps and tiles. The outer 10 keys, the faders, wheels and velocities are
 *            read through smk_ui.h by the interface (not used by main.c yet). */
#include "../fm1/fm1.h"
#include "../fm1/panel.h"
#include "../fm1/adc.h"
#include "../fm1/board.h"
#include "smk_hw.h"
#include "smk_ui.h"
#if __STDC_HOSTED__
#include <string.h>
#else                                                   /* the firmware: core/libc.c has them, and there is no string.h */
#include <stddef.h>
void *memset(void *d, int c, size_t n); void *memcpy(void *d, const void *s, size_t n);
void *memmove(void *d, const void *s, size_t n); int memcmp(const void *x, const void *y, size_t n);
#endif

/* FM-1 button id (fm1.h BTN_*) -> SMK button index (smk_logic.h order); the LED of button k is LED k */
static const uint8_t BTN_TO_SMK[14] = { 4, 5, 14, 8, 9, 7, 13, 10, 12, 11, 6, 15, 16, 17 };
/* FM-1 encoder -> SMK knob (0 = K1): SELECT K2, ALGORITHM K3, KNOB1..4 K5..K8, PRESETS K4 */
static const uint8_t ENC_TO_SMK[7] = { 1, 2, 4, 5, 6, 7, 3 };
/* the 16 pads (reading order) as the FM-1's note keys F3.. + n: the white keys F3 G3 A3 B3 C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 */
static const uint8_t WHITE_NOTE[16] = { 0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19, 21, 23, 24, 26 };
#define KEY_FIRST 5                       /* the SMK key 5 (F3) is the FM-1's key 0 */

static uint8_t kvel[37], pvel[16];   /* (kvel[27..36]: the ten outer keys) */
static uint32_t b_seen, k_seen, x_seen;
static uint32_t frame_seen;
static int ticking;
static int32_t master = 900;              /* the virtual MASTER pot: 0..1023 (88 %: SLOOP 3 plays 0.5 x^2 of it; 62 % was quiet) */
static uint8_t drum_route;                /* the pads as a drum kit: not keys (smk_pad_route) */
static uint32_t pad_seen;
static uint8_t lvl[PANEL_NKEY];           /* what main.c asked: 0 off .. 4 full (panel_led, panel_glow, panel_level) */
static uint8_t on_[PANEL_NKEY], glow_[PANEL_NKEY];
static uint8_t cur_level[PANEL_NKEY];     /* what is shown now */
#ifdef SMK_MOCK
#define LOWBSS
#else
#define LOWBSS __attribute__((section(".lowbss")))     /* (the slot's RAM is full; panel_init clears these) */
#endif
static uint16_t pad_tint LOWBSS;          /* RGB565: what main.c asked for the lit pads (0: the default) */
static uint16_t pad_col[16] LOWBSS;       /* a pad of its own colour this frame (0: the tint) */
static uint8_t pad_light = 255;           /* PAD LIGHTS cap (the interface may lower it) */

static void drain(void)                   /* the events: velocities kept; the state words are what the API reads */
{
    smk_t *s = smk_hw_state(); smk_ev e;
    while (smk_ev_pop(s, &e)) {
        if (e.type == SMK_EV_KEY_ON && e.id >= KEY_FIRST && e.id < KEY_FIRST + 27) kvel[e.id - KEY_FIRST] = e.val;
        else if (e.type == SMK_EV_KEY_ON && e.id < 37) kvel[e.id < 5 ? e.id + 27 : e.id] = e.val;   /* (the outer keys: SMK keys 0..4 and 32..36) */
        else if (e.type == SMK_EV_PAD_ON) { pvel[e.id] = e.val; if (e.id < 16) kvel[WHITE_NOTE[e.id]] = e.val; }   /* (and under the white key it plays) */
    }
}
static void put_rgb(smk_t *s, int w, uint16_t c, int v)   /* an RGB565 colour (the interface's) at v/255 of its brightness */
{
    smk_pad_rgb(s, w, (uint8_t)(((c >> 8) & 0xF8) * v >> 8), (uint8_t)(((c >> 3) & 0xFC) * v >> 8), (uint8_t)((c << 3 & 0xF8) * v >> 8));
}
void smk_pad_tint(uint16_t c) { pad_tint = c; }
void smk_pad_colour(int pad, uint16_t c) { if (pad >= 0 && pad < 16) pad_col[pad] = c; }
#ifdef SX_DIAG_LEDS
int diag_led = -1;
#endif
static void lights(void)                  /* what is asked, onto the button LEDs and the pads */
{
    smk_t *s = smk_hw_state();
    for (int id = 0; id < PANEL_NKEY; id++) {
        int l = on_[id] ? 4 : glow_[id] ? (lvl[id] > 1 ? lvl[id] : 1) : lvl[id];
        if (id < 14 && ((s->btns >> BTN_TO_SMK[id]) & 1u)) l = 4;               /* a button lights while it is held (the FM-1's buttons do not: the SMK-37's text is lit) */
        if (id == BTN_REC) smk_led_set(s, 18, l >= 2);                         /* (LED 18, found on a unit, is REC's own text: it follows REC) */
        if (id < 14) { smk_led_set(s, BTN_TO_SMK[id], l >= 2); continue; }       /* a button LED is on or off */
        cur_level[id] = (uint8_t)l;
    }
#ifdef SX_DIAG_LEDS
    for (int k = 0; k < 4; k++) smk_led_set(s, k, diag_led == k);              /* (a diagnostic: LED 0-3 and 18 one at a time, main.c says which) */
    smk_led_set(s, 18, diag_led == 18);
#else
    for (int k = 0; k < 4; k++) smk_led_set(s, k, 1);                           /* LEDs 0-3 (found on a unit: KNOB BANK, FADER BANK, < and >) are on, to light their text; 18 is REC's text, left off */
#endif
    if (drum_route) {                                                           /* DRUM KIT: orange, bright while a pad is held */
        for (int w = 0; w < 16; w++) {
            int v = (((s->pads_down >> w) & 1u) ? 255 : 36) * pad_light / 255;
            put_rgb(s, w, pad_col[w] ? pad_col[w] : pad_tint ? pad_tint : 0xFA20, v);   /* (0xFA20: orange) */
        }
        return;
    }
    for (int w = 0; w < 16; w++) {
        static const uint8_t B[5] = { 0, 12, 40, 110, 255 };
        int l = cur_level[14 + WHITE_NOTE[w]], v = B[l] * pad_light / 255;
        put_rgb(s, w, pad_col[w] ? pad_col[w] : pad_tint ? pad_tint : 0xFFFF, v);
    }
}

void panel_init(void) { pad_tint = 0; memset(pad_col, 0, sizeof pad_col); smk_hw_init(0); memset(lvl, 0, sizeof lvl); memset(on_, 0, sizeof on_); memset(glow_, 0, sizeof glow_); ticking = 0; frame_seen = 0; }
void panel_ticking(void) { ticking = 1; }
void panel_tick(void) { smk_hw_tick(); smk_trs_poll(); }
void panel_glow_us(int us) { (void)us; }
int panel_step(void)
{
    smk_t *s = smk_hw_state();
    if (!ticking) smk_hw_tick();                                                /* a scan step a call, as the FM-1's one column */
    uint32_t f = s->tick >> 4; int done = f != frame_seen; frame_seen = f;
    if (done) { drain(); lights(); smk_pad_flush(); }
    return done;
}
void panel_dark(void) { if (!ticking) smk_hw_dark(); }
void panel_glow_off(void) { }

uint32_t panel_buttons(void)
{
    uint32_t b = smk_hw_state()->btns, r = 0;
    for (int i = 0; i < 14; i++) if ((b >> BTN_TO_SMK[i]) & 1u) r |= 1u << i;
    return r;
}
uint32_t panel_keys(void)
{
    smk_t *s = smk_hw_state(); uint32_t k = (uint32_t)s->keys, r = (k >> KEY_FIRST) & 0x7FFFFFFu, p = s->pads_down;
    if (!drum_route) for (int w = 0; w < 16; w++) if ((p >> w) & 1u) r |= 1u << WHITE_NOTE[w];
    return r;
}
uint32_t smk_pad_keys(void)                           /* the key bits that come from the pads (KEYS), apart from the keys' */
{
    uint32_t p = smk_hw_state()->pads_down, r = 0;
    if (!drum_route) for (int w = 0; w < 16; w++) if ((p >> w) & 1u) r |= 1u << WHITE_NOTE[w];
    return r;
}
uint32_t panel_key_edges(uint32_t *released) { uint32_t k = panel_keys(), p = k & ~k_seen; *released = k_seen & ~k; k_seen = k; return p; }
static uint32_t synth_pend, synth_last;   /* "<" ">" with SEQ held: an OCT- / OCT+ press (then its release the next call): the step page */
uint32_t panel_button_edges(uint32_t *released)
{
    uint32_t b = panel_buttons(), p = b & ~b_seen; *released = b_seen & ~b; b_seen = b;
    *released |= synth_last; synth_last = synth_pend; p |= synth_pend; synth_pend = 0;
    return p;
}
/* "<" and ">" are one SELECT click back / forward (SLOOP Pro: as K2; with SEQ held, the step page) */
static uint8_t pn_grp; static int pn_acc;
static int pn_clicks(void)
{
    static uint32_t seen; uint32_t b = smk_extra_buttons() & 12u, p = b & ~seen; seen = b;
    int d = (int)((p >> SMKX_NEXT) & 1u) - (int)((p >> SMKX_PREV) & 1u);
    if (d && ((panel_buttons() >> BTN_SEQ) & 1u)) {             /* SEQ held: the step page, as the octave buttons do there */
        synth_pend |= 1u << (d < 0 ? BTN_OCT_DOWN : BTN_OCT_UP); return 0;
    }
    if (pn_grp) { pn_acc += d; return 0; }                       /* (the main screen: the sound groups, not SELECT's clicks: smk_pn_take) */
    return d;
}
void smk_pn_group(int on) { pn_grp = (uint8_t)(on != 0); }
int smk_pn_take(void) { int d = pn_acc; pn_acc = 0; return d; }
static uint8_t kb_on;
void smk_knob_bank(int on) { kb_on = (uint8_t)on; }
int smk_knob_take(int k) { return k >= 0 && k < 8 ? smk_enc_take(smk_hw_state(), k) : 0; }
int panel_enc_take(int e)
{
    if (e < 0 || e >= 7) return 0;
    if (kb_on) return e == 0 ? pn_clicks() : 0;          /* bank B: the knobs are smk_controls' */
    return smk_enc_take(smk_hw_state(), ENC_TO_SMK[e]) + (e == 0 ? pn_clicks() : 0);
}

void panel_led(int id, int on) { if (id >= 0 && id < PANEL_NKEY) on_[id] = (uint8_t)on; }
void panel_glow(int id) { if (id >= 0 && id < PANEL_NKEY) glow_[id] = 1; }
void panel_glow_clear(void) { memset(glow_, 0, sizeof glow_); memset(lvl, 0, sizeof lvl); memset(pad_col, 0, sizeof pad_col); }
void panel_level(int id, int l) { if (id >= 0 && id < PANEL_NKEY) lvl[id] = (uint8_t)(l < 0 ? 0 : l > 4 ? 4 : l); }
/* the calibration of the FM-1's matrix does not exist here: the SMK's map is fixed (docs/01 section 5) */
int panel_map(const uint8_t btn[14], const uint8_t enc[7], const int8_t dir[7]) { (void)btn; (void)enc; (void)dir; return 0; }
/* the raw buttons: boot reads them for RESCUE (OCT- alone held at power-on: the way back from a bad project, and REC there is the chip's USB
 * download mode). Both octave buttons would start the FM-1's matrix calibration, which does not exist here: they count as OCT- (RESCUE). */
uint32_t panel_raw_buttons(void) { uint32_t b = panel_buttons() & 3u; return b == 3u ? 1u : b; }
int panel_raw_enc_take(int e) { (void)e; return 0; }

/* ---------------------------------------------------------------- the ADC: MASTER is K1, the battery's divider is unknown */
void adc_init(void) { }
int32_t adc_read(uint32_t ch)
{
    if (ch == ADC_CH_MASTER) {
        if (!kb_on) master += smk_enc_take(smk_hw_state(), 0) * 24;
        if (master < 0) master = 0;
        if (master > 1023) master = 1023;
        return master;
    }
    if (ch == ADC_CH_BATT) {         /* mux C address 7. The divider ratio is not measured (docs/01 6.6), but M-VAVE's own bars sit at
                                      * 530 / 560 / 602 here and 531 / 561 / 591 on the FM-1, and SLOOP Pro reads the same scale: the
                                      * FM-1's conversion is used (an assumption; the % is approximate until measured on a unit) */
        int32_t b = smk_hw_state()->batt_raw;
        return b > 0 ? b : -1;       /* nothing read yet: no level */
    }
    return -1;
}

/* ---------------------------------------------------------------- the extras (smk_ui.h) */
uint32_t smk_extra_buttons(void)
{
    uint32_t b = smk_hw_state()->btns;
    return (b & 1u) | ((b >> 1) & 1u) << 1 | ((b >> 2) & 1u) << 2 | ((b >> 3) & 1u) << 3;
}
uint32_t smk_extra_edges(uint32_t *released) { uint32_t b = smk_extra_buttons(), p = b & ~x_seen; *released = x_seen & ~b; x_seen = b; return p; }
void smk_pad_route(int drum) { if ((drum != 0) != (drum_route != 0)) pad_seen = smk_hw_state()->pads_down; drum_route = (uint8_t)(drum != 0); }
uint32_t smk_pad_edges(uint32_t *released)
{
    uint32_t p = smk_hw_state()->pads_down & 0xFFFFu, e = drum_route ? p & ~pad_seen : 0, r = drum_route ? pad_seen & ~p : 0;
    pad_seen = p; *released = r; return e;
}
int smk_pad_key(int p) { return p >= 0 && p < 16 ? WHITE_NOTE[p] : 0; }
int smk_fader_value(int i) { return smk_fader(smk_hw_state(), i); }
int smk_pitch_value(void) { return smk_pitch(smk_hw_state()); }
int smk_mod_value(void) { return smk_mod(smk_hw_state()); }
int smk_key_velocity(int n) { return n >= 0 && n < 27 ? kvel[n] : 0; }
int smk_outer_velocity(int i) { return i >= 0 && i < 10 ? kvel[27 + i] : 0; }
int smk_pad_velocity(int p) { return p >= 0 && p < 16 ? pvel[p] : 0; }
int smk_pad_pressure(int p) { return p >= 0 && p < 16 ? smk_hw_state()->pad_press[p] : 0; }
/* the sustain pedal (SLOOP Pro's rule): the rest level is the reading at power-on, either polarity; down when it is 450+ away,
 * up again within 250; three equal readings in a row; down for over 120 s without a change: the pedal is unplugged or stuck, so
 * what it reads now is the new rest. */
int smk_pedal(void)
{
    static uint16_t rest, last; static uint8_t down, run, init; static uint32_t t_change;
    smk_t *s = smk_hw_state(); int d, want = down;
    if (!init) { if (!s->pedal_raw) return 0; rest = s->pedal_raw; init = 1; t_change = s->tick; return 0; }
    d = (int)s->pedal_raw - (int)rest; if (d < 0) d = -d;
    if (d >= 450) want = 1; else if (d <= 250) want = 0;
    if (want == down) { run = 0; if (down && s->tick - t_change > 1200000u) { rest = s->pedal_raw; down = 0; t_change = s->tick; } return down; }
    if (s->pedal_raw == last) run++; else run = 1;
    last = s->pedal_raw;
    if (run >= 3) { down = (uint8_t)want; run = 0; t_change = s->tick; }
    return down;
}
int smk_key_extra(void)
{
    uint64_t k = smk_hw_state()->keys;
    return (int)((k & 0x1Fu) | (((k >> 32) & 0x1Fu) << 5));
}
