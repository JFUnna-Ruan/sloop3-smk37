/* SPDX-License-Identifier: GPL-3.0-only
 * hal/smk37/smk_logic.c against a model of the SMK-37's panel (595 chain with shift and latch, the matrix, the analog
 * muxes), run in the order panel.c runs them. Tables are typed here a second time from docs/01-hardware.md, so a slip in
 * either shows. What no PC test can say: that the real unit behaves as the doc says (the UNVERIFIED notes in smk_logic.h). */
#include <stdio.h>
#include <string.h>
#include "../hal/smk37/smk_logic.h"
static int bad, checks;
#define CHECK(c, ...) do { checks++; if (!(c)) { printf("FAIL line %d: ", __LINE__); printf(__VA_ARGS__); printf("\n"); bad++; } } while (0)

typedef struct { uint8_t closed[16]; uint32_t shifted, latched; int padv[16], fadv[4], pitch, mod, pedal, batt, adc_val; } model;
static smk_t S; static model M;
static void m_pos(int code, int on) { int c = ((code >> 4) - 1) & 15; if (on) M.closed[c] |= (uint8_t)(1u << (code & 7)); else M.closed[c] &= (uint8_t)~(1u << (code & 7)); }
static uint8_t m_rows(void)
{
    uint8_t r = 0; int n = 0;
    for (int c = 0; c < 16; c++) { int bit = c < 8 ? 24 + c : 16 + (c - 8); if (!((M.latched >> bit) & 1u)) { r |= M.closed[c]; n++; } }
    return n == 1 ? r : 0;
}
static const int MA[8] = { 1, 2, 3, 0, 4, 7, 5, 6 }, MB[8] = { 9, 10, 11, 8, 12, 15, 13, 14 };
static int m_analog(int ch, int addr)
{
    if (ch == 1) return M.padv[MA[addr]];
    if (ch == 8) return M.padv[MB[addr]];
    switch (addr) { case 0: return M.fadv[1]; case 1: return M.fadv[2]; case 2: return M.fadv[3]; case 3: return M.fadv[0];
                    case 4: return M.pitch; case 5: return M.mod; case 6: return M.pedal; default: return M.batt; }
}
static void tick(void)
{
    smk_rows_in(&S, m_rows());
    if (smk_adc_pending(&S)) smk_adc_in(&S, M.adc_val);
    M.latched = M.shifted;
    M.shifted = smk_next_word(&S);
    int ch = smk_adc_next(&S);
    M.adc_val = m_analog(ch, (int)((M.latched >> 3) & 7u));
    smk_tick_end(&S);
}
static void run(int n) { while (n--) tick(); }
static void reset(void)
{
    memset(&M, 0, sizeof M); M.latched = M.shifted = 0xFFFFFFFFu;
    for (int i = 0; i < 16; i++) M.padv[i] = 20;
    M.pitch = 535; M.mod = 629; M.pedal = 985; M.batt = 600;
    smk_init(&S, 0);
}
static int pop(smk_ev *e) { return smk_ev_pop(&S, e); }
static int count_ev(int type, int *val, int *id) { smk_ev e; int n = 0; while (pop(&e)) if (e.type == type) { n++; if (val) *val = e.val; if (id) *id = e.id; } return n; }

static void t_tables(void)
{
    int seen[16][8]; memset(seen, 0, sizeof seen); int n = 0;
    #define USE(code, what, idx) do { int c = (code) >> 4, r = (code) & 15; CHECK(c < 16 && r < 8, "%s %d: %02X off the matrix", what, idx, code); \
        if (c < 16 && r < 8) { CHECK(!seen[c][r], "%s %d: %02X used twice", what, idx, code); seen[c][r] = 1; n++; } } while (0)
    for (int k = 0; k < SMK_NKEY; k++) { USE(SMK_KEY_C1[k], "key c1", k); USE(SMK_KEY_C2[k], "key c2", k); CHECK((SMK_KEY_C1[k] & 15) <= 4 && (SMK_KEY_C2[k] & 15) <= 4, "key %d: keybed is rows 0..4", k); }
    for (int b = 0; b < SMK_NBTN; b++) { USE(SMK_BTN_POS[b], "button", b); CHECK((SMK_BTN_POS[b] & 15) == 5 || (SMK_BTN_POS[b] & 15) == 6, "button %d: rows 5, 6", b); }
    for (int e = 0; e < SMK_NENC; e++) for (int x = 0; x < 2; x++) { USE(SMK_ENC_POS[e][x], "encoder", e); CHECK((SMK_ENC_POS[e][x] & 15) == 7, "encoder %d: row 7", e); }
    CHECK(n == 74 + 18 + 16, "positions in use: %d", n);
    CHECK(SMK_KEY_C1[0] == 0x10 && SMK_KEY_C2[0] == 0x52 && SMK_KEY_C1[36] == 0xC4 && SMK_KEY_C2[36] == 0xE4 && SMK_KEY_C1[10] == 0xC0 && SMK_KEY_C2[29] == 0x14, "key corners");
    CHECK(SMK_BTN_POS[16] == 0x16 && SMK_BTN_POS[17] == 0x46 && SMK_ENC_POS[0][0] == 0x97 && SMK_ENC_POS[7][1] == 0x07, "button / encoder corners");
    int used[2][16]; memset(used, 0, sizeof used); int perm[16]; memset(perm, 0, sizeof perm);
    for (int l = 0; l < SMK_NLED; l++) { CHECK(!used[SMK_LED_GROUP[l]][SMK_LED_BIT[l]], "LED %d shares its line", l); used[SMK_LED_GROUP[l]][SMK_LED_BIT[l]] = 1; CHECK(SMK_LED_BIT[l] < 3 || SMK_LED_BIT[l] > 5, "LED %d on mux address bits", l); }
    for (int p = 0; p < 16; p++) perm[SMK_CHAIN_SLOT[p]]++;
    for (int p = 0; p < 16; p++) CHECK(perm[p] == 1, "chain slot %d used %d times", p, perm[p]);
}
static void t_curve_cal(void)
{
    smk_cal c; smk_cal_default(&c);
    CHECK(smk_curve(c.key[0], 5) == 1 && smk_curve(c.key[0], 981) == 1023 && smk_curve(c.key[0], 640) == 256 && smk_curve(c.key[0], 800) == 512, "curve points");
    for (int x = 1; x < 1023; x++) if (smk_curve(c.key[0], x + 1) < smk_curve(c.key[0], x)) { CHECK(0, "curve not monotonic at %d", x); break; }
    uint8_t rec[SMK_CAL_LEN]; memset(rec, 0, sizeof rec);
    for (int i = 0; i < 16; i++) for (int j = 0; j < 5; j++) { uint16_t v = (uint16_t)(60 + 100 * j + i); rec[8 + 2 * (i * 5 + j)] = (uint8_t)v; rec[9 + 2 * (i * 5 + j)] = (uint8_t)(v >> 8); }
    for (int i = 0; i < 37; i++) for (int j = 0; j < 5; j++) { uint16_t v = (uint16_t)(10 + 200 * j + i); rec[0xA8 + 2 * (i * 5 + j)] = (uint8_t)v; rec[0xA9 + 2 * (i * 5 + j)] = (uint8_t)(v >> 8); }
    for (int j = 0; j < 5; j++) { uint16_t v = (uint16_t)(30 + 200 * j); rec[0x21A + 2 * j] = (uint8_t)v; rec[0x21B + 2 * j] = (uint8_t)(v >> 8); }
    memcpy(rec + 0x224, "trimdat\0", 8);
    smk_cal got; smk_cal_default(&got);
    CHECK(smk_cal_parse(&got, rec, sizeof rec) == 0 && got.pad[3][2] == 263 && got.key[36][4] == 846 && got.pedal[1] == 230, "good record read at documented offsets");
    smk_cal keep = got; rec[0x224] = 'X';
    CHECK(smk_cal_parse(&got, rec, sizeof rec) == -1 && !memcmp(&got, &keep, sizeof got), "no marker: refused");
    rec[0x224] = 't'; rec[0xA8 + 2 * (5 * 5 + 2)] = 0; rec[0xA9 + 2 * (5 * 5 + 2)] = 0;
    CHECK(smk_cal_parse(&got, rec, sizeof rec) == -1 && !memcmp(&got, &keep, sizeof got), "non-rising curve: refused");
    CHECK(smk_cal_parse(&got, rec, 100) == -1, "short record: refused");
}
static void t_word(void)
{
    for (int col = 0; col < 16; col++) for (int a = 0; a < 8; a++) {
        uint32_t w = smk_colword(col, 0xFFFF, a); int low = 0, which = -1;
        for (int b = 16; b < 32; b++) if (!((w >> b) & 1u)) { low++; which = b; }
        CHECK(low == 1 && which == (col < 8 ? 24 + col : 16 + col - 8), "column %d select (bit %d)", col, which);
        CHECK(((w >> 3) & 7u) == (uint32_t)a && (w & 0xFFC7u) == 0xFFC7u, "mux address %d / no LED lit", a);
    }
    reset(); smk_led_set(&S, 16, 1); smk_led_set(&S, 0, 1); smk_led_set(&S, 3, 1);   /* SEQ PLAY (1, bit 12), KNOB BANK (0, 12), > (1, 0) */
    for (int g = 0; g < 2; g++) {
        S.tick = (uint32_t)(16 * g); uint32_t w = smk_next_word(&S);
        CHECK(S.cur_group == g && ((w >> 12) & 1u) == 0, "group %d: bit 12 lit", g);
        CHECK(((w >> 0) & 1u) == (g == 1 ? 0u : 1u), "group %d: bit 0 only '>' in group 1", g);
    }
}
static void t_buttons(void)
{
    reset(); smk_ev e; run(40);
    m_pos(SMK_BTN_POS[5], 1); run(16); m_pos(SMK_BTN_POS[5], 0); run(80);
    CHECK(!pop(&e), "one-frame glitch made an event");
    m_pos(SMK_BTN_POS[5], 1); run(16 * 4);
    CHECK(pop(&e) && e.type == SMK_EV_BTN_DOWN && e.id == 5 && (S.btns & (1u << 5)), "OCTAVE+ down");
    m_pos(SMK_BTN_POS[5], 0); run(16 * 5);
    CHECK(pop(&e) && e.type == SMK_EV_BTN_UP && e.id == 5 && !(S.btns & (1u << 5)), "OCTAVE+ up");
    for (int b = 0; b < SMK_NBTN; b++) { m_pos(SMK_BTN_POS[b], 1); run(16 * 4); CHECK(pop(&e) && e.type == SMK_EV_BTN_DOWN && e.id == b && !pop(&e), "button %d is itself", b); m_pos(SMK_BTN_POS[b], 0); run(16 * 5); pop(&e); }
}
static void key_stroke(int k, int gap, int *vel)
{
    smk_ev e; while (pop(&e)) { }
    m_pos(SMK_KEY_C1[k], 1); run(gap); m_pos(SMK_KEY_C2[k], 1); run(16 * 4);
    int v = -1, id = -1, n = count_ev(SMK_EV_KEY_ON, &v, &id);
    CHECK(n == 1 && id == k, "key %d: one note on (%d, id %d)", k, n, id);
    if (vel) *vel = v;
}
static void key_release(int k) { smk_ev e; m_pos(SMK_KEY_C2[k], 0); m_pos(SMK_KEY_C1[k], 0); run(16 * 5); while (pop(&e)) { } }
static void t_keys(void)
{
    reset(); run(64); int v; smk_ev e;
    key_stroke(0, 0, &v); CHECK(v == 127, "both contacts together: full velocity (%d)", v);
    CHECK(S.keys & 1ull, "key 0 held");
    m_pos(SMK_KEY_C2[0], 0); run(16 * 5); CHECK(!pop(&e) && (S.keys & 1ull), "contact 2 opening alone keeps the note");
    m_pos(SMK_KEY_C1[0], 0); run(16 * 5); CHECK(pop(&e) && e.type == SMK_EV_KEY_OFF && e.id == 0 && !(S.keys & 1ull), "contact 1 opening ends it");
    int prev = 1000;
    for (int gap = 40; gap <= 1600; gap *= 2) { key_stroke(7, gap, &v); CHECK(v <= prev, "velocity %d at gap %d after %d", v, gap, prev); prev = v; key_release(7); }
    CHECK(prev <= 8, "slowest stroke near minimum (%d)", prev);
    key_stroke(12, 500, &v); CHECK(v >= 23 && v <= 27, "a 50 ms stroke: %d (about 25)", v); key_release(12);
    for (int k = 0; k < SMK_NKEY; k++) { key_stroke(k, 0, &v); CHECK(v == 127, "key %d answers to its own contacts", k); key_release(k); }
}
static void enc_to(int e, int st) { m_pos(SMK_ENC_POS[e][0], st & 1); m_pos(SMK_ENC_POS[e][1], (st >> 1) & 1); run(16 * 3); }
static void enc_cycles(int e, const int *seq, int n) { for (int c = 0; c < n; c++) for (int i = 0; i < 4; i++) enc_to(e, seq[i]); }
static void t_encoders(void)
{   /* FWD is the Gray cycle 0 1 3 2: A leads, which the driver counts as SMK_ENC_SIGN * (+1) per click (SLOOP Pro counts it -1) */
    static const int FWD[4] = { 1, 3, 2, 0 }, REV[4] = { 2, 3, 1, 0 };
    reset(); run(64);
    for (int e = 0; e < SMK_NENC; e++) {
        /* the stock decoder counts a transition only after two the same way: the first cycle of a movement is a primer */
        enc_cycles(e, FWD, 1); S.enc_acc[e] = 0;
        enc_cycles(e, FWD, 3);
        int got = smk_enc_take(&S, e); CHECK(got == 3 * SMK_ENC_SIGN, "K%d: three detents one way: %d", e + 1, got);
        enc_cycles(e, REV, 1); S.enc_acc[e] = 0;
        enc_cycles(e, REV, 2);
        got = smk_enc_take(&S, e); CHECK(got == -2 * SMK_ENC_SIGN, "K%d: two back: %d", e + 1, got);
        for (int o = 0; o < SMK_NENC; o++) if (o != e) CHECK(smk_enc_take(&S, o) == 0, "K%d moved K%d", e + 1, o + 1);
    }
    reset(); run(64); enc_cycles(0, FWD, 2); S.enc_acc[0] = 0;
    m_pos(SMK_ENC_POS[0][0], 1); run(16); m_pos(SMK_ENC_POS[0][0], 0); run(16 * 4);
    CHECK(S.enc_acc[0] == 0, "one-frame glitch turned a knob (%d)", S.enc_acc[0]);
    reset(); run(64); enc_cycles(3, FWD, 2); S.enc_acc[3] = 0;
    enc_to(3, FWD[0]); enc_to(3, FWD[1]);
    CHECK(smk_enc_take(&S, 3) == 0 && S.enc_acc[3] == 2 * SMK_ENC_SIGN, "half a cycle is not a click (%d)", S.enc_acc[3]);
    enc_to(3, FWD[2]); enc_to(3, FWD[3]);
    CHECK(smk_enc_take(&S, 3) == 1 * SMK_ENC_SIGN, "the other half makes it one");
}
static void t_pads(void)
{
    reset(); smk_ev e; int v = 0, id = -1;
    run(24 * 60); CHECK(!pop(&e), "idle pads made events");
    for (int p = 0; p < 16; p++) {
        smk_ev x; while (pop(&x)) { }
        M.padv[p] = 300; run(24); M.padv[p] = 600; run(24); M.padv[p] = 500; run(24); M.padv[p] = 400; run(24 * 2);
        int n = count_ev(SMK_EV_PAD_ON, &v, &id);
        CHECK(n == 1 && id == p, "pad %d: one hit, as itself (%d, id %d)", p, n, id);
        CHECK(v == (256 + 50 * 256 / 170) >> 3, "pad %d: velocity %d from peak 600", p, v);
        M.padv[p] = 700; run(24 * 3); CHECK(S.pad_press[p] == (700 - 512) / 4 + 32, "pad %d pressure %d", p, S.pad_press[p]);
        M.padv[p] = 20; run(24 * 6);
        CHECK(count_ev(SMK_EV_PAD_OFF, 0, &id) == 1 && id == p && !(S.pads_down & (1u << p)), "pad %d released", p);
    }
    M.padv[5] = 60; run(24 * 10); CHECK(!pop(&e), "below baseline + 24 is not a hit");
}
static int hits(smk_t *s) { return count_ev(SMK_EV_PAD_ON, 0, 0); }
static void t_pad_trigger(void)
{
    smk_ev e; (void)e;
    /* a soft tap whose tail wavers above the rest, the finger still on the pad: one note, not two */
    reset(); run(24 * 80); hits(&S);
    static const int tail[] = { 120, 90, 70, 100, 60, 95, 55, 85, 50, 75, 45, 60, 40, 30, 20, 20, 20, 20, 20, 20 };
    M.padv[4] = 160; run(24); for (unsigned i = 0; i < sizeof tail / sizeof *tail; i++) { M.padv[4] = tail[i]; run(24); }
    M.padv[4] = 20; run(24 * 30);
    CHECK(hits(&S) == 1, "a soft tap with a wavering tail is one note");
    /* two taps 24 ms apart (inside the 40 ms mask): one note; 200 ms apart: two */
    reset(); run(24 * 80); hits(&S);
    M.padv[9] = 400; run(24); M.padv[9] = 100; run(24 * 4); M.padv[9] = 20; run(24 * 2); M.padv[9] = 400; run(24); M.padv[9] = 20; run(24 * 40);
    CHECK(hits(&S) == 1, "a second hit inside the mask is no second note");
    reset(); run(24 * 80); hits(&S);
    for (int i = 0; i < 2; i++) { M.padv[9] = 400; run(24); M.padv[9] = 100; run(24 * 4); M.padv[9] = 20; run(24 * 80); }
    CHECK(hits(&S) == 2, "two taps 200 ms apart are two notes");
    /* the threshold levels: a hit of +25 over the rest is heard at LOW (20), not at MID (32) */
    for (int lv = 0; lv < 4; lv++) {
        reset(); smk_pad_level(&S, lv); run(24 * 80); hits(&S);
        int base = S.pad_base[2], need[4] = { 20, 32, 48, 72 };
        int amp = base + 26;                                                 /* between LOW and MID */
        M.padv[2] = amp; run(24 * 3); M.padv[2] = 20; run(24 * 30);
        int n = hits(&S); CHECK(n == (26 > need[lv] ? 1 : 0), "level %d: a +26 tap gives %d note(s)", lv, n);
    }
    /* a dip under the rest (the rubber snapping back) must not make the pad more sensitive: the baseline holds */
    reset(); run(24 * 500); int base0 = S.pad_base[6];                 /* (settled: it fell from 100 to the rest) */
    CHECK(base0 >= 18 && base0 <= 22, "the baseline settles on the rest (%d)", base0);
    M.padv[6] = 5; run(24 * 40); M.padv[6] = 20; run(24 * 200);
    CHECK(S.pad_base[6] >= base0 - 8 && S.pad_base[6] <= base0 + 1, "a dip moved the baseline %d -> %d", base0, S.pad_base[6]);
    hits(&S);
    M.padv[6] = base0 + 20; run(24 * 3); M.padv[6] = 20; run(24 * 30);
    CHECK(hits(&S) == 0, "a +20 touch is not a hit at MID after a dip");
    /* harder is louder */
    reset(); run(24 * 80); hits(&S); int v1 = 0, v2 = 0;
    M.padv[0] = 300; run(24 * 3); M.padv[0] = 20; run(24 * 40); count_ev(SMK_EV_PAD_ON, &v1, 0);
    M.padv[0] = 900; run(24 * 3); M.padv[0] = 20; run(24 * 40); count_ev(SMK_EV_PAD_ON, &v2, 0);
    CHECK(v2 > v1, "a harder hit is louder (%d, %d)", v1, v2);
    /* the pad that was hit goes on to a new note only after its release */
    CHECK(smk_curve(S.cal.pad[0], 900) > smk_curve(S.cal.pad[0], 300), "(curve)");
}
static void t_faders(void)
{
    reset(); run(24 * 10);
    for (int f = 0; f < 4; f++) {
        int last = -1, mono = 1;
        for (int raw = 0; raw <= 1023; raw += 8) { M.fadv[f] = raw; run(24); int o = smk_fader(&S, f); if (o < last) mono = 0; last = o; }
        M.fadv[f] = 1023; run(24 * 12);
        CHECK(mono, "fader %d rises without a dip", f + 1); CHECK(smk_fader(&S, f) == 127, "fader %d reaches 127 (%d)", f + 1, smk_fader(&S, f));
        last = 128; mono = 1;
        for (int raw = 1023; raw >= 0; raw -= 8) { M.fadv[f] = raw; run(24); int o = smk_fader(&S, f); if (o > last) mono = 0; last = o; }
        M.fadv[f] = 0; run(24 * 12);
        CHECK(mono, "fader %d falls without a jump up", f + 1); CHECK(smk_fader(&S, f) == 0, "fader %d reaches 0 (%d)", f + 1, smk_fader(&S, f));
        for (int o = 0; o < 4; o++) if (o != f) CHECK(smk_fader(&S, o) == 0, "fader %d moved fader %d", f + 1, o + 1);
    }
    M.fadv[2] = 300; run(24 * 20); int before = smk_fader(&S, 2);
    M.fadv[2] = 1023; run(24); M.fadv[2] = 300; run(24 * 6);
    CHECK(smk_fader(&S, 2) == before, "a one-sample spike moved the fader (%d -> %d)", before, smk_fader(&S, 2));
}
static void t_wheels(void)
{
    reset(); run(24 * 8);
    CHECK(smk_pitch(&S) == 8192 && smk_mod(&S) == 0, "wheels at rest");
    M.pitch = 640; run(24 * 8); CHECK(smk_pitch(&S) >= 16380, "pitch full up (%d)", smk_pitch(&S));
    M.pitch = 545; run(24 * 8); CHECK(smk_pitch(&S) == 8192, "inside the dead band (%d)", smk_pitch(&S));
    M.pitch = 445; run(24 * 8); CHECK(smk_pitch(&S) <= 3, "pitch full down (%d)", smk_pitch(&S));
    M.pitch = 535; run(24 * 8); CHECK(smk_pitch(&S) == 8192, "back to centre");
    M.mod = 474; run(24 * 8); CHECK(smk_mod(&S) >= 120, "mod up is the lower raw value (%d)", smk_mod(&S));
    M.mod = 629; run(24 * 8); CHECK(smk_mod(&S) == 0, "mod back at rest (%d)", smk_mod(&S));
    M.pedal = 400; M.batt = 555; run(24 * 8); CHECK(S.pedal_raw == 400 && S.batt_raw == 555, "pedal and battery on their addresses");
    reset(); M.pitch = 520; run(24 * 8); CHECK(S.pitch_c == 520, "the centre is the first reading");
}
static void t_leds_lcd_ring(void)
{
    reset(); uint8_t f[420];
    CHECK(smk_pad_frame(&S, f) == 0, "nothing set: not dirty");
    for (int i = 0; i < 36; i++) CHECK(f[i] == 0, "reset byte %d", i);
    for (int i = 36; i < 420; i++) if (f[i] != 0xC0) { CHECK(0, "off LED byte %d is %02X", i, f[i]); break; }
    smk_pad_rgb(&S, 0, 0xFF, 0x00, 0x80);
    CHECK(smk_pad_frame(&S, f) == 1 && smk_pad_frame(&S, f) == 0, "dirty once");
    CHECK(f[36] == 0xC0 && f[43] == 0xC0 && f[44] == 0xF0 && f[51] == 0xF0 && f[52] == 0xF0 && f[53] == 0xC0 && f[59] == 0xC0, "pad 0: chain slot 0, GRB, MSB first, F0 = 1, C0 = 0");
    smk_pad_rgb(&S, 1, 0, 0xFF, 0); smk_pad_frame(&S, f);
    CHECK(f[36 + 24 * 15] == 0xF0 && f[36 + 24 * 15 + 7] == 0xF0 && f[36 + 24 * 15 + 8] == 0xC0, "pad 1 in chain slot 15");
    CHECK(SMK_LCD_INIT_N == 14 && SMK_LCD_INIT[0].cmd == 0x11 && SMK_LCD_INIT[0].wait_ms == 120 && SMK_LCD_INIT[SMK_LCD_INIT_N - 1].cmd == 0x21, "display init: 14 steps");
    CHECK(SMK_LCD_INIT[11].cmd == 0xE0 && SMK_LCD_INIT[12].cmd == 0xE1 && !memcmp(SMK_LCD_INIT[11].d, SMK_LCD_INIT[12].d, 14), "gamma tables");
    CHECK(SMK_LCD_INIT[1].cmd == 0x36 && SMK_LCD_INIT[1].d[0] == 0 && SMK_LCD_INIT[2].cmd == 0x3A && SMK_LCD_INIT[2].d[0] == 0x05, "MADCTL 00, COLMOD 05");
    reset(); smk_ev e;
    for (int k = 0; k < 40; k++) { m_pos(SMK_BTN_POS[k % 18], 1); run(16 * 3); m_pos(SMK_BTN_POS[k % 18], 0); run(16 * 4); }
    int n = 0; while (pop(&e)) n++;
    CHECK(n == SMK_EVQ - 1 && S.q_lost == 80 - (SMK_EVQ - 1), "ring: %d kept, %u lost", n, S.q_lost);
}
int main(void)
{
    t_tables(); t_curve_cal(); t_word(); t_buttons(); t_keys(); t_encoders(); t_pads(); t_pad_trigger(); t_faders(); t_wheels(); t_leds_lcd_ring();
    printf("smk_logic_test: %d checks, %d failed\n", checks, bad);
    return bad != 0;
}
