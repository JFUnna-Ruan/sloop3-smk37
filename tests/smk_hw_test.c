/* SPDX-License-Identifier: GPL-3.0-only
 * hal/smk37/panel.c and board.c against a model of the chip's side of every register access (SMK_MOCK): the SPI2 DMA into
 * the 595 chain, the latch pulse on PA1, the return lines read through the GPIO input registers, the ADC's start / done
 * bits, the LED commons, the display's SPI1 and IOMAP group bit. It checks the glue (which pin is which row, which ADC
 * channel is which mux, the order of a tick), not the chip: facts the doc marks "analysis" stay open. */
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include "../hal/smk37/smk_regs.h"
#include "../hal/smk37/smk_hw.h"
#include "../hal/fm1/board.h"
static int bad, checks;
#define CHECK(c, ...) do { checks++; if (!(c)) { printf("FAIL line %d: ", __LINE__); printf(__VA_ARGS__); printf("\n"); bad++; } } while (0)

#include "smk_chip_model.h"
static void run(int n) { while (n--) smk_hw_tick(); }
static int count_ev(smk_t *s, int type, int *val, int *id) { smk_ev e; int n = 0; while (smk_ev_pop(s, &e)) if (e.type == type) { n++; if (val) *val = e.val; if (id) *id = e.id; } return n; }
static void reset(void)
{
    memset(regs, 0, sizeof regs); nreg = 0; shifted = 0xFFFFFFFFu; latched = 0xFFFFFFFFu; memset(closed, 0, sizeof closed);
    for (int i = 0; i < 16; i++) padv[i] = 20;
    for (int i = 0; i < 4; i++) fadv[i] = 0;
    pitch = 535; mod = 629; pedal = 985; batt = 600; dma_n = latch_n = adc_n = spi1_tx = iomap_bad = 0;
    smk_hw_init(0);
}

static void t_init(void)
{
    reset();
    CHECK(*slot(0x11E00) == 0x4021u && *slot(0x11E04) == 5, "SPI2: CON 0x4020 then enable, BAUD 5 (%x, %u)", *slot(0x11E00) & 0xFFFF, *slot(0x11E04));
    CHECK(((*slot(0x51020) >> 16) & 3u) == 2u, "SPI2 on group C (IOMAP_CON1 bits 17..16 = 10)");
    CHECK(!(*slot(0x51020) & (1u << 4)), "SPI1 left on group A");
    uint32_t pa_pu = *slot(0x50010), ph_pu = *slot(0x50000 + 0x40 * 7 + 0x10);
    CHECK(pa_pu == ((1u<<2)|(1u<<5)|(1u<<6)|(1u<<7)|(1u<<9)) && ph_pu == ((1u<<6)|(1u<<8)|(1u<<9)), "return lines have pull-ups: %x %x", pa_pu, ph_pu);
    CHECK(!(*slot(0x5000C) & ((1u<<8)|(1u<<10))) && !(*slot(0x50000 + 0x40 * 2 + 0x0C) & (1u << 9)), "analog pins: input buffer off");
    CHECK(!(*slot(0x50010) & ((1u<<8)|(1u<<10))), "analog pins: no pull-ups");
    CHECK(!(*slot(0x50008) & ((1u<<0)|(1u<<1)|(1u<<3)|(1u<<4))) , "OE, latch, CLK, MOSI are outputs");
    CHECK(!(*slot(0x50000) & 1u), "output enable held low");
    for (int r = 0; r < 6; r++) CHECK(*slot(0x50000 + 0x40 * 1 + 4 * r) == 0, "PB1 / port B untouched (reg +%x = %x)", 4 * r, *slot(0x50000 + 0x40 + 4 * r));
}
static void t_scan_glue(void)
{
    reset(); run(64); smk_t *s = smk_hw_state(); smk_ev e;
    CHECK(dma_n == 64 && latch_n >= 63, "one DMA and one latch a tick (%u, %u)", dma_n, latch_n);
    CHECK(smk_hw_late() == 0, "no tick found its transfer undone (%u)", smk_hw_late());
    for (int b = 0; b < SMK_NBTN; b++) { m_pos(SMK_BTN_POS[b], 1); run(16 * 4); CHECK(smk_ev_pop(s, &e) && e.type == SMK_EV_BTN_DOWN && e.id == b && !smk_ev_pop(s, &e), "button %d seen through the pins", b); m_pos(SMK_BTN_POS[b], 0); run(16 * 5); smk_ev_pop(s, &e); }
    {   /* every physical position (74 key contacts, 18 buttons, 16 encoder lines) reaches its own bit of its own column, through its pin */
        uint8_t pos[108]; int np = 0, rowsum = 0;
        for (int k = 0; k < SMK_NKEY; k++) { pos[np++] = SMK_KEY_C1[k]; pos[np++] = SMK_KEY_C2[k]; }
        for (int b = 0; b < SMK_NBTN; b++) pos[np++] = SMK_BTN_POS[b];
        for (int e = 0; e < SMK_NENC; e++) { pos[np++] = SMK_ENC_POS[e][0]; pos[np++] = SMK_ENC_POS[e][1]; }
        for (int i = 0; i < np; i++) {
            int col = pos[i] >> 4, row = pos[i] & 7;
            m_pos(pos[i], 1); run(16 * 2 + 3);
            int ok = (s->raw[col] >> row) & 1; for (int c = 0; c < 16; c++) if (c != col && s->raw[c]) ok = 0;
            CHECK(ok && s->raw[col] == (1u << row), "position %02X: col %d row %d (raw %02X)", pos[i], col, row, s->raw[col]);
            rowsum |= 1 << row; m_pos(pos[i], 0); run(16 * 2 + 3); while (smk_ev_pop(s, &e)) { }
        }
        CHECK(rowsum == 0xFF, "all 8 return lines were exercised (%02X)", rowsum);
    }
}
static void t_analog_glue(void)
{
    reset(); run(24 * 60); smk_t *s = smk_hw_state(); smk_ev e; int v, id;
    CHECK(!smk_ev_pop(s, &e), "idle pads made events");
    CHECK(adc_n > 24 * 50, "conversions ran (%u)", adc_n);
    for (int p = 0; p < 16; p++) {
        while (smk_ev_pop(s, &e)) { }
        padv[p] = 300; run(24); padv[p] = 600; run(24); padv[p] = 500; run(24); padv[p] = 400; run(48);
        int n = count_ev(s, SMK_EV_PAD_ON, &v, &id); CHECK(n == 1 && id == p, "pad %d through ch 1 / ch 8 (%d, id %d)", p, n, id);
        padv[p] = 20; run(24 * 4); count_ev(s, SMK_EV_PAD_OFF, 0, 0);
    }
    for (int f = 0; f < 4; f++) { fadv[f] = 1023; run(24 * 40); CHECK(smk_fader(s, f) == 127, "fader %d (%d)", f + 1, smk_fader(s, f)); for (int o = 0; o < 4; o++) if (o != f) CHECK(smk_fader(s, o) == 0, "fader %d moved %d", f + 1, o + 1); fadv[f] = 0; run(24 * 40); }
    pitch = 640; run(24 * 8); CHECK(smk_pitch(s) >= 16380, "pitch wheel (%d)", smk_pitch(s)); pitch = 535; run(24 * 8);
    mod = 474; run(24 * 8); CHECK(smk_mod(s) >= 120, "mod wheel (%d)", smk_mod(s));
    pedal = 400; batt = 555; run(24 * 8); CHECK(s->pedal_raw == 400 && s->batt_raw == 555, "pedal / battery");
    CHECK(s->adc_miss == 0, "no conversion missed (%u)", s->adc_miss);
}
static void t_commons(void)
{
    reset(); smk_t *s = smk_hw_state(); smk_led_set(s, 0, 1); smk_led_set(s, 3, 1);   /* KNOB BANK in group 0, '>' in group 1 */
    int saw0 = 0, saw1 = 0;
    for (int t = 0; t < 64; t++) {
        smk_hw_tick(); uint32_t c = *slot(0x16A0C);
        CHECK((c & 0x1000Fu) == 0x1000Fu, "commons: GPIO-mode bits kept (%x)", c);
        int g0on = !(c & (1u << 17)), g1on = !(c & (1u << 18));
        if (t >= 1) CHECK(g0on != g1on, "exactly one common on (%x) at tick %d", c, t);
        if (t >= 1) { int grp = (int)(((t - 1) >> 4) & 1); CHECK((grp == 0 && g0on) || (grp == 1 && g1on), "tick %d: common for group %d (%x)", t, grp, c); }
        uint32_t w = latched; int lit12 = !((w >> 12) & 1u), lit0 = !(w & 1u);
        if (g0on && t > 2) { saw0 = 1; CHECK(!lit0, "group 0 frame: '>' (group 1) not lit"); }
        if (g1on && t > 2) { saw1 = 1; CHECK(lit0 && !lit12, "group 1 frame: '>' lit, KNOB BANK not"); }
    }
    CHECK(saw0 && saw1, "both groups shown");
    smk_hw_dark(); CHECK(*slot(0x16A0C) & (3u << 17) , "dark: both commons off (high)"); CHECK(shifted == 0xFFFFFFFFu && latched == 0xFFFFFFFFu, "dark: nothing selected");
}
static void t_lcd_leds(void)
{
    reset(); smk_t *s = smk_hw_state();
    time_init(60);                                                       /* the mock's timer does not run: lcd_init would wait for ever */
    CHECK(smk_pad_flush() == 0, "nothing changed: no frame");
    smk_pad_rgb(s, 3, 1, 2, 3); spi1_tx = 0;
    CHECK(smk_pad_flush() == 1 && spi1_tx == 8, "a changed frame is sent once: the long reset (7 x 36 zeros), then the 420 bytes");
    CHECK(!(*slot(0x51020) & (1u << 4)) && *slot(0x11D04) == 4, "after the LEDs: SPI1 back on group A at the display's baud rate");
    CHECK(iomap_bad == 0, "the LED frame went out on group B");
    CHECK(smk_pad_flush() == 0, "not twice");
}
int main(void)
{
    t_init(); t_scan_glue(); t_analog_glue(); t_commons(); t_lcd_leds();
    printf("smk_hw_test: %d checks, %d failed\n", checks, bad);
    return bad != 0;
}
