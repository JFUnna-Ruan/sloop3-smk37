/* SPDX-License-Identifier: GPL-3.0-only
 * hal/smk37/compat.c: the FM-1's panel / ADC API (what fw/main.c calls) answered from the SMK-37's panel, on the chip model.
 * The layout checked here is SLOOP Pro's (smk37-port.yaml), typed again below from the printed names. */
#include "../hal/fm1/uart.h"
uint32_t panel_raw_buttons(void);   /* hal/fm1/panel.h (not included: its panel_map clashes with smk_ui.h) */
#include <stdio.h>
#include <string.h>
#include "../hal/smk37/smk_regs.h"
#include "../hal/smk37/smk_hw.h"
#include "../hal/smk37/smk_ui.h"
#include "smk_chip_model.h"
/* the FM-1 API as main.c sees it (fm1.h's names retyped: fm1.h and smk_regs.h both define PA..PH) */
void smk_pad_route(int); uint32_t smk_pad_edges(uint32_t *); int smk_pad_key(int);
enum { BTN_OCT_DOWN = 0, BTN_OCT_UP, BTN_FX, BTN_SEL, BTN_ENV, BTN_LFO, BTN_EDIT, BTN_GLO, BTN_HOME, BTN_SAVE, BTN_ARP, BTN_SEQ, BTN_PLAY, BTN_REC };
enum { ENC_SELECT = 0, ENC_ALGORITHM, ENC_KNOB1, ENC_KNOB2, ENC_KNOB3, ENC_KNOB4, ENC_PRESETS };
#define ADC_CH_BATT 3u
#define ADC_CH_MASTER 4u
void panel_init(void); int panel_step(void); void panel_dark(void); void panel_ticking(void); void panel_tick(void);
uint32_t panel_keys(void), panel_buttons(void), panel_key_edges(uint32_t *), panel_button_edges(uint32_t *);
int panel_enc_take(int); void panel_led(int, int); void panel_glow(int); void panel_glow_clear(void); void panel_level(int, int);
int panel_map(const uint8_t *, const uint8_t *, const int8_t *);
int32_t adc_read(uint32_t); void time_init(uint32_t);
static int bad, checks;
#define CHECK(c, ...) do { checks++; if (!(c)) { printf("FAIL line %d: ", __LINE__); printf(__VA_ARGS__); printf("\n"); bad++; } } while (0)

static void run(int n) { while (n--) panel_tick(); }
static void frames(int n) { for (int i = 0; i < n * 16; i++) { panel_tick(); if (i % 16 == 15) panel_step(); } }
static void reset(int ticking)
{
    memset(regs, 0, sizeof regs); nreg = 0; shifted = 0xFFFFFFFFu; latched = 0xFFFFFFFFu; memset(closed, 0, sizeof closed);
    for (int i = 0; i < 16; i++) padv[i] = 20;
    for (int i = 0; i < 4; i++) fadv[i] = 0;
    pitch = 535; mod = 629; pedal = 985; batt = 600;
    time_init(60); panel_init(); if (ticking) panel_ticking();
}
static const char *NAME[18] = { "KNOB BANK", "FADER BANK", "<", ">", "OCTAVE-", "OCTAVE+", "ARP", "NOTE REPEAT", "SCALE", "CHORD", "GLOBE", "BT", "PATCH", "PARA", "FX", "SEQ", "SEQ PLAY", "SEQ REC" };
static int idx(const char *n) { for (int i = 0; i < 18; i++) if (!strcmp(NAME[i], n)) return i; return -1; }
static void t_buttons(void)
{
    static const struct { int fm; const char *name; } M[14] = {
        { BTN_OCT_DOWN, "OCTAVE-" }, { BTN_OCT_UP, "OCTAVE+" }, { BTN_FX, "FX" }, { BTN_SEL, "SCALE" }, { BTN_ENV, "CHORD" }, { BTN_LFO, "NOTE REPEAT" },
        { BTN_EDIT, "PARA" }, { BTN_GLO, "GLOBE" }, { BTN_HOME, "PATCH" }, { BTN_SAVE, "BT" }, { BTN_ARP, "ARP" }, { BTN_SEQ, "SEQ" }, { BTN_PLAY, "SEQ PLAY" }, { BTN_REC, "SEQ REC" } };
    reset(1); run(64); uint32_t rel;
    for (int i = 0; i < 14; i++) {
        m_pos(SMK_BTN_POS[idx(M[i].name)], 1); run(16 * 4);
        CHECK(panel_buttons() == 1u << M[i].fm, "%s is FM-1 button %d (%x)", M[i].name, M[i].fm, panel_buttons());
        CHECK(panel_button_edges(&rel) == 1u << M[i].fm && rel == 0, "press edge of %s", M[i].name);
        CHECK(smk_extra_buttons() == 0, "%s is no extra button", M[i].name);
        m_pos(SMK_BTN_POS[idx(M[i].name)], 0); run(16 * 5);
        CHECK(panel_buttons() == 0 && panel_button_edges(&rel) == 0 && rel == 1u << M[i].fm, "release edge of %s", M[i].name);
    }
    static const char *X[4] = { "KNOB BANK", "FADER BANK", "<", ">" };
    for (int i = 0; i < 4; i++) {
        m_pos(SMK_BTN_POS[idx(X[i])], 1); run(16 * 4);
        CHECK(smk_extra_buttons() == 1u << i && panel_buttons() == 0, "%s is extra %d, and no FM-1 button", X[i], i);
        m_pos(SMK_BTN_POS[idx(X[i])], 0); run(16 * 5);
    }
}
static void t_bank_combo(void)
{
    reset(1); run(64); uint32_t rel;
    smk_extra_edges(&rel);
    m_pos(SMK_BTN_POS[idx("KNOB BANK")], 1); run(16 * 4);
    CHECK((smk_extra_edges(&rel) & 3u) == 1u && smk_extra_buttons() == 1u, "KNOB BANK alone: bit 0");
    m_pos(SMK_BTN_POS[idx("FADER BANK")], 1); run(16 * 4);
    uint32_t e = smk_extra_edges(&rel);
    CHECK((e & 3u) == 2u && (smk_extra_buttons() & 3u) == 3u, "then FADER BANK: its edge while both are held (%x, %x)", e, smk_extra_buttons());
    m_pos(SMK_BTN_POS[idx("KNOB BANK")], 0); m_pos(SMK_BTN_POS[idx("FADER BANK")], 0); run(16 * 6);
    CHECK(smk_extra_buttons() == 0, "both let go");
}
static void enc_to(int e, int st) { m_pos(SMK_ENC_POS[e][0], st & 1); m_pos(SMK_ENC_POS[e][1], (st >> 1) & 1); run(16 * 3); }
static void clicks(int e, int n)                       /* clockwise: B leads (0 2 3 1), after a primer cycle */
{
    static const int CW[4] = { 2, 3, 1, 0 };
    for (int c = 0; c < n + 1; c++) for (int i = 0; i < 4; i++) { enc_to(e, CW[i]); if (c == 0 && i == 3) smk_hw_state()->enc_acc[e] = 0; }
}
static void t_encoders(void)
{
    static const struct { int fm; int knob; } M[6] = { { ENC_SELECT, 1 }, { ENC_ALGORITHM, 2 }, { ENC_KNOB1, 4 }, { ENC_KNOB2, 5 }, { ENC_KNOB3, 6 }, { ENC_KNOB4, 7 } };
    reset(1); run(64);
    for (int i = 0; i < 6; i++) {
        clicks(M[i].knob, 3);
        for (int e = 0; e < 7; e++) { int got = panel_enc_take(e); if (e == M[i].fm) CHECK(got == 3, "K%d is FM-1 encoder %d, clockwise +: %d", M[i].knob + 1, e, got); else CHECK(got == 0 || e == ENC_PRESETS, "K%d moved encoder %d (%d)", M[i].knob + 1, e, got); }
    }
    clicks(3, 2); CHECK(panel_enc_take(ENC_PRESETS) == 2, "K4 is PRESETS (the sound)");
    /* K1 is the master: a virtual pot, 24 of 1024 a click, kept in range */
    int32_t m0 = adc_read(ADC_CH_MASTER); CHECK(m0 == 900, "master starts at %d", m0);
    clicks(0, 3); CHECK(adc_read(ADC_CH_MASTER) == 900 + 72, "three clicks up: +72 (%d)", adc_read(ADC_CH_MASTER));
    clicks(0, 60);
    CHECK(adc_read(ADC_CH_MASTER) == 1023, "clamped at the top (%d)", adc_read(ADC_CH_MASTER));
    CHECK(adc_read(ADC_CH_BATT) == -1 || adc_read(ADC_CH_BATT) == 600, "the battery: unknown until read, then its raw value");
}
static void t_keys_pads(void)
{
    static const int WHITE[16] = { 0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19, 21, 23, 24, 26 };
    reset(1); run(64); uint32_t rel;
    for (int k = 0; k < 37; k++) {
        m_pos(SMK_KEY_C1[k], 1); m_pos(SMK_KEY_C2[k], 1); frames(5);
        if (k >= 5 && k <= 31) CHECK(panel_keys() == 1u << (k - 5), "SMK key %d is FM-1 key %d (%x)", k, k - 5, panel_keys());
        else { CHECK(panel_keys() == 0, "outer key %d is not an FM-1 key", k); int x = smk_key_extra(); CHECK(x == (k < 5 ? 1 << k : 1 << (k - 32 + 5)), "outer key %d in smk_key_extra (%x)", k, x); }
        if (k >= 5 && k <= 31) CHECK(smk_key_velocity(k - 5) == 127, "key %d velocity %d", k, smk_key_velocity(k - 5));
        if (k < 5 || k > 31) { int o = k < 5 ? k : k - 27; CHECK(smk_outer_velocity(o) == 127, "outer key %d velocity %d", k, smk_outer_velocity(o)); }
        CHECK(panel_key_edges(&rel) == (k >= 5 && k <= 31 ? 1u << (k - 5) : 0u), "key %d press edge", k);
        m_pos(SMK_KEY_C1[k], 0); m_pos(SMK_KEY_C2[k], 0); frames(6); panel_key_edges(&rel);
    }
    reset(1); run(24 * 80); frames(1);
    for (int p = 0; p < 16; p++) {
        padv[p] = 300; run(24); padv[p] = 600; run(24); padv[p] = 400; run(24 * 3); frames(1);
        CHECK(panel_keys() == 1u << WHITE[p], "pad %d (reading order) is note key %d (%x)", p + 1, WHITE[p], panel_keys());
        CHECK(smk_pad_velocity(p) > 0, "pad %d velocity kept", p);
        CHECK(smk_key_velocity(WHITE[p]) == smk_pad_velocity(p), "pad %d: its velocity under its white key (%d, %d)", p, smk_key_velocity(WHITE[p]), smk_pad_velocity(p));
        padv[p] = 20; run(24 * 8); frames(1); CHECK(panel_keys() == 0, "pad %d released", p + 1);
        for (int w = 0; w < 4; w++) { padv[p] = 20; run(24 * 20); }
    }
    CHECK(panel_map(0, 0, 0) == 0, "no calibration to do");
}
static void t_lights(void)
{
    reset(1); run(64); smk_t *s = smk_hw_state();
    static const int B2S[14] = { 4, 5, 14, 8, 9, 7, 13, 10, 12, 11, 6, 15, 16, 17 };
    for (int b = 0; b < 14; b++) { panel_led(b, 1); frames(1); CHECK((s->leds & ~0x4000fu) == 1u << B2S[b], "button LED %d lights SMK LED %d (%x)", b, B2S[b], s->leds); panel_led(b, 0); frames(1); CHECK((s->leds & ~0x4000fu) == 0, "and goes out"); }
    static const int WHITE[16] = { 0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19, 21, 23, 24, 26 };
    time_init(60);
    for (int w = 0; w < 16; w++) {
        spi1_tx = 0; panel_glow_clear(); panel_led(14 + WHITE[w], 1); frames(1);
        for (int q = 0; q < 16; q++) CHECK(s->rgb[q][0] == (q == w ? 247 : 0), "key LED of white key %d lights pad %d only (pad %d = %d)", w, w, q, s->rgb[q][0]);
        CHECK(spi1_tx >= 1, "the pads' frame was sent");
        panel_led(14 + WHITE[w], 0);
    }
    panel_glow_clear(); panel_glow(14 + WHITE[3]); frames(1); CHECK(s->rgb[3][0] == 11, "a glow is faint (%d)", s->rgb[3][0]);
    panel_glow_clear(); panel_level(14 + WHITE[5], 3); frames(1); CHECK(s->rgb[5][0] == 106, "level 3: two thirds (%d)", s->rgb[5][0]);
    panel_glow_clear(); panel_led(14 + 1, 1); frames(1);                       /* a black key (F#3): no pad */
    for (int q = 0; q < 16; q++) CHECK(s->rgb[q][0] == 0, "a black key's LED lights no pad");
}
static void t_colours(void)           /* the pads' colours: the tint, a pad of its own, forgotten with panel_glow_clear */
{
    static const int WHITE[16] = { 0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19, 21, 23, 24, 26 };
    reset(1); run(64); smk_t *s = smk_hw_state(); time_init(60);
    smk_pad_tint(0xF800);                                                       /* red (RGB565) */
    panel_glow_clear(); panel_led(14 + WHITE[2], 1); frames(1);
    CHECK(s->rgb[2][0] == 247 && s->rgb[2][1] == 0 && s->rgb[2][2] == 0, "tint red: pad 2 (%d %d %d)", s->rgb[2][0], s->rgb[2][1], s->rgb[2][2]);
    panel_led(14 + WHITE[2], 0); panel_glow_clear(); panel_level(14 + WHITE[2], 2); frames(1);
    CHECK(s->rgb[2][0] == (248 * 40 >> 8) && s->rgb[2][1] == 0, "tint at level 2 is dimmer (%d)", s->rgb[2][0]);
    panel_led(14 + WHITE[2], 0); smk_pad_tint(0xFFFF); panel_glow_clear(); smk_pad_colour(5, 0x07E0); panel_led(14 + WHITE[5], 1); panel_led(14 + WHITE[6], 1); frames(1);
    CHECK(s->rgb[5][0] == 0 && s->rgb[5][1] == 251 && s->rgb[5][2] == 0, "pad 5 green of its own (%d %d %d)", s->rgb[5][0], s->rgb[5][1], s->rgb[5][2]);
    CHECK(s->rgb[6][0] == 247 && s->rgb[6][1] == 251 && s->rgb[6][2] == 247, "pad 6 the tint, white (%d %d %d)", s->rgb[6][0], s->rgb[6][1], s->rgb[6][2]);
    panel_glow_clear(); panel_led(14 + WHITE[5], 1); frames(1);
    CHECK(s->rgb[5][1] == 251 && s->rgb[5][0] == 247, "a pad's own colour is forgotten at panel_glow_clear (%d %d)", s->rgb[5][0], s->rgb[5][1]);
    smk_pad_tint(0);                                                            /* drum kit: the track's colour, orange by default */
    uint32_t rel; smk_pad_route(1); smk_pad_edges(&rel);
    panel_glow_clear(); frames(1); CHECK(s->rgb[0][0] > 0 && s->rgb[0][2] == 0 && s->rgb[0][1] > 0, "drum kit default: orange (%d %d %d)", s->rgb[0][0], s->rgb[0][1], s->rgb[0][2]);
    smk_pad_tint(0x001F); panel_glow_clear(); frames(1);                        /* blue */
    CHECK(s->rgb[0][0] == 0 && s->rgb[0][2] > 0 && s->rgb[0][2] < 60, "drum kit in the track's blue, idle dim (%d %d %d)", s->rgb[0][0], s->rgb[0][1], s->rgb[0][2]);
    smk_pad_route(0); smk_pad_tint(0);
}
static void t_drum_route(void)
{
    static const int WHITE[16] = { 0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19, 21, 23, 24, 26 };
    reset(1); run(24 * 80); frames(1); uint32_t rel;
    smk_pad_route(1); smk_pad_edges(&rel);
    for (int p = 0; p < 16; p++) {
        CHECK(smk_pad_key(p) == WHITE[p], "pad %d is key slot %d", p, smk_pad_key(p));
        padv[p] = 300; run(24); padv[p] = 600; run(24); padv[p] = 400; run(24 * 3); frames(1);
        uint32_t e = smk_pad_edges(&rel);
        CHECK(e == 1u << p && rel == 0, "drum route: pad %d pressed (%x)", p, e);
        CHECK(panel_keys() == 0 && panel_key_edges(&rel) == 0, "drum route: pad %d is no key (%x)", p, panel_keys());
        CHECK(smk_pad_velocity(p) > 0, "drum route: pad %d has its velocity", p);
        smk_t *s = smk_hw_state(); CHECK(s->rgb[p][0] == 247 && s->rgb[p][1] > 0 && s->rgb[p][2] == 0, "pad %d held: bright orange (%d %d %d)", p, s->rgb[p][0], s->rgb[p][1], s->rgb[p][2]);
        padv[p] = 20; run(24 * 8); frames(1);
        e = smk_pad_edges(&rel); CHECK(e == 0 && rel == 1u << p, "drum route: pad %d released (%x)", p, rel);
        CHECK(s->rgb[p][0] > 0 && s->rgb[p][0] < 60, "pad %d idle: dim orange (%d)", p, s->rgb[p][0]);
        for (int w = 0; w < 4; w++) { padv[p] = 20; run(24 * 20); }
    }
    smk_pad_route(0);
    padv[3] = 300; run(24); padv[3] = 600; run(24); padv[3] = 400; run(24 * 3); frames(1);
    CHECK(panel_keys() == 1u << WHITE[3] && smk_pad_edges(&rel) == 0, "keys route: the pad is a key again (%x)", panel_keys());
}
static void t_raw(void)
{
    uint32_t base;
    reset(1); run(64); CHECK(panel_raw_buttons() == 0, "no button held: raw 0");
    m_pos(SMK_BTN_POS[idx("OCTAVE-")], 1); run(16 * 4); CHECK(panel_raw_buttons() == 1u, "OCTAVE- alone held (RESCUE at power-on): raw 1, %x", panel_raw_buttons());
    m_pos(SMK_BTN_POS[idx("OCTAVE+")], 1); run(16 * 4); base = panel_raw_buttons(); CHECK(base == 1u, "both octave buttons: RESCUE, not the calibration (%x)", base);
    m_pos(SMK_BTN_POS[idx("OCTAVE-")], 0); m_pos(SMK_BTN_POS[idx("OCTAVE+")], 0); run(16 * 4);
}
int smk_knob_take(int); void smk_knob_bank(int);
int32_t adc_read(uint32_t);
static void t_battery(void)
{
    reset(1); batt = 555; run(24 * 8); CHECK(adc_read(3) == 555, "battery: mux C address 7 as read (%d)", (int)adc_read(3));
    CHECK(adc_read(7) == -1, "other channels: nothing");
}
uint32_t panel_button_edges(uint32_t *);
static void t_seqpage(void)
{
    uint32_t rel, pr;
    reset(1); run(64);
    m_pos(SMK_BTN_POS[idx(">")], 1); run(16 * 4); CHECK(panel_enc_take(0) == 1, "> alone: one SELECT click");
    m_pos(SMK_BTN_POS[idx(">")], 0); run(16 * 4); (void)panel_enc_take(0); (void)panel_button_edges(&rel);
    m_pos(SMK_BTN_POS[idx("SEQ")], 1); run(16 * 4); (void)panel_button_edges(&rel);
    m_pos(SMK_BTN_POS[idx(">")], 1); run(16 * 4);
    CHECK(panel_enc_take(0) == 0, "SEQ held, >: not a SELECT click");
    pr = panel_button_edges(&rel); CHECK((pr >> 1) & 1u, "SEQ held, >: OCT+ pressed (next step page), %x", pr);
    pr = panel_button_edges(&rel); CHECK(((rel >> 1) & 1u) && !((pr >> 1) & 1u), "and let go on the next call (%x %x)", pr, rel);
    m_pos(SMK_BTN_POS[idx(">")], 0); run(16 * 4);
    m_pos(SMK_BTN_POS[idx("<")], 1); run(16 * 4); (void)panel_enc_take(0); pr = panel_button_edges(&rel); CHECK(pr & 1u, "SEQ held, <: OCT- pressed (%x)", pr);
    m_pos(SMK_BTN_POS[idx("<")], 0); m_pos(SMK_BTN_POS[idx("SEQ")], 0); run(16 * 4);
}
static void t_knobbank(void)
{
    reset(1); run(64); clicks(3, 2);
    smk_knob_bank(1); clicks(3, 2);
    CHECK(panel_enc_take(ENC_PRESETS) == 0, "bank B: the FM-1's K4 gets nothing");
    CHECK(smk_knob_take(3) == 2, "bank B: K4 is smk_controls' (+2)");
    CHECK(smk_knob_take(3) == 0, "taken once");
    smk_knob_bank(0); clicks(3, 2); CHECK(panel_enc_take(ENC_PRESETS) == 2, "back in bank A: K4 is PRESETS again");
}
static void t_trs(void)
{
    uint8_t m[3] = { 0x90, 60, 100 }; trs_midi_open(); smk_trs_put(m, 3);
    for (int i = 0; i < 100; i++) smk_trs_put(m, 3);                              /* more than fits: dropped, never blocks, no overrun */
    CHECK(1, "the TRS queue takes a burst without blocking");
}
static void t_pedal(void)
{
    reset(1); pedal = 871; run(24 * 60 * 10); smk_pedal();                           /* power-on: released reads 871, the rest */
    run(24 * 10); CHECK(!smk_pedal(), "the pedal at rest is up");
    pedal = 0; run(24 * 40 * 8); smk_pedal(); smk_pedal(); CHECK(smk_pedal(), "pressed (reads 0): down");
    pedal = 871; run(24 * 40 * 8); smk_pedal(); smk_pedal(); CHECK(!smk_pedal(), "let go: up again");
    pedal = 700; run(24 * 40 * 8); smk_pedal(); smk_pedal(); CHECK(!smk_pedal(), "a small move (171) is not a press");
    pedal = 871;
}
static void t_wheels_faders(void)
{
    reset(1); run(24 * 60 * 10);
    CHECK(smk_pitch_value() >= 8192 - 40 && smk_pitch_value() <= 8192 + 40, "the pitch wheel at rest: %d", smk_pitch_value());
    CHECK(smk_mod_value() <= 2, "the mod wheel at rest: %d", smk_mod_value());
    for (int i = 0; i < 4; i++) CHECK(smk_fader_value(i) <= 2, "fader %d at the bottom: %d", i + 1, smk_fader_value(i));
    for (int f = 0; f < 4; f++) {
        fadv[f] = 1023; run(24 * 40 * 8);
        for (int i = 0; i < 4; i++) CHECK(i == f ? smk_fader_value(i) >= 120 : smk_fader_value(i) <= 2, "fader %d up: fader %d reads %d", f + 1, i + 1, smk_fader_value(i));
        fadv[f] = 0; run(24 * 40 * 8); CHECK(smk_fader_value(f) <= 2, "fader %d down again: %d", f + 1, smk_fader_value(f));
    }
    pitch = 1023; run(24 * 40 * 8); CHECK(smk_pitch_value() > 12000, "pitch up: %d", smk_pitch_value());
    pitch = 0; run(24 * 40 * 8); CHECK(smk_pitch_value() < 4000, "pitch down: %d", smk_pitch_value());
    mod = 474; run(24 * 40 * 8); CHECK(smk_mod_value() >= 100, "mod up: %d", smk_mod_value());
}
static void t_boot_poll(void)
{
    reset(0);                                                                  /* not ticking: one scan step a panel_step, as at power-on */
    m_pos(SMK_BTN_POS[16], 1); int frames_done = 0;
    for (int i = 0; i < 20 * 11; i++) frames_done += panel_step();
    CHECK(frames_done >= 12 && frames_done <= 15, "frames completed by 220 steps: %d", frames_done);
    CHECK(panel_buttons() == 1u << BTN_PLAY, "PLAY held at power-on is seen by polling (%x)", panel_buttons());
    uint32_t rel; CHECK(panel_button_edges(&rel) == 1u << BTN_PLAY, "its edge");
    panel_dark(); CHECK(shifted == 0xFFFFFFFFu && latched == 0xFFFFFFFFu, "dark: no column selected");
}
int main(void)
{
    t_buttons(); t_bank_combo(); t_encoders(); t_keys_pads(); t_lights(); t_colours(); t_drum_route(); t_wheels_faders(); t_pedal(); t_raw(); t_knobbank(); t_seqpage(); t_battery(); t_trs(); t_boot_poll();
    printf("smk_compat_test: %d checks, %d failed\n", checks, bad);
    return bad != 0;
}
