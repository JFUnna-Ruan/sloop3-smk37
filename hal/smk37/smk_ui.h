/* SPDX-License-Identifier: GPL-3.0-only
 * What the SMK-37 has that the FM-1 does not, for the interface (compat.c). The FM-1's panel API (hal/fm1/panel.h) is
 * answered by compat.c; these are the extras: the four buttons the FM-1 lacks, the faders, the wheels, the velocities.
 * Layout: SLOOP Pro's (isod89/sloop-pro, smk37-port.yaml, GPL-3.0). */
#pragma once
#include <stdint.h>
enum { SMKX_KNOB_BANK = 0, SMKX_FADER_BANK, SMKX_PREV, SMKX_NEXT };
uint32_t smk_extra_buttons(void);        /* bit SMKX_*: held */
uint32_t smk_extra_edges(uint32_t *released);
uint32_t smk_pad_keys(void);            /* the key bits held by the pads (KEYS mode), not by the keys */
void smk_pn_group(int on);              /* 1: "<" ">" are not SELECT's clicks: smk_pn_take gives them (the main screen: the sound groups) */
int smk_pn_take(void);                  /* "<" ">" pressed since the last call: -1 each "<", +1 each ">" */
void smk_pad_route(int drum);            /* 1: the pads are a drum kit, not keys (panel_keys leaves them out); 0: keys (the default) */
uint32_t smk_pad_edges(uint32_t *released);   /* bit pad 0..15: pressed / released since the last call (only while routed as drums) */
int smk_pad_key(int pad);                /* the key slot (0..26) the pad is as a key */
void smk_pad_tint(uint16_t rgb565);      /* the colour the lit pads take (0: white for keys, orange for the drum kit); say it every frame */
void smk_pad_colour(int pad, uint16_t rgb565);   /* one pad (0..15) another colour, this frame only (panel_glow_clear forgets it) */
int smk_fader_value(int i);              /* FADER 1..4 = 0..3: 0..127 */
int smk_pitch_value(void);               /* 0..16383, 8192 at rest */
int smk_mod_value(void);                 /* 0..127 */
int smk_key_velocity(int white_key_bit); /* MIDI velocity 1..127 of the last press of F3.. + n (n 0..26); 0 if none */
int smk_outer_velocity(int i);          /* the same for the ten outer keys (i: bit of smk_key_extra, 0..9) */
int smk_pad_velocity(int pad);           /* the same for pad 0..15 (reading order) */
int smk_pad_pressure(int pad);           /* 0..127 while held */
void smk_trs_put(const uint8_t *msg, int n);   /* queue a MIDI message for the TRS jack (never blocks; dropped when full) */
void smk_trs_poll(void);                 /* send the next queued byte when the last one has gone (panel_tick) */
void smk_knob_bank(int on);              /* 1: bank B, the knobs are not the FM-1's K1..K8 any more: smk_knob_take reads them */
int smk_knob_take(int k);                /* the clicks of knob k (0..7 = K1..K8) since the last call (bank B) */
int smk_pedal(void);                     /* 1 while the sustain pedal is down (poll it; the rest level is learnt at power-on) */
int smk_key_extra(void);                 /* the outer keys held: bit 0..4 = C3..E3, bit 5..9 = G5..C6 */
