/* SPDX-License-Identifier: GPL-3.0-only
 * The SMK-37's panel as pure logic: see smk_logic.h. Written for this project from fm1-to-smk37's docs/01-hardware.md. */
#include "smk_logic.h"
#if __STDC_HOSTED__
#include <string.h>
#else                                                   /* the firmware: core/libc.c has them, and there is no string.h */
#include <stddef.h>
void *memset(void *d, int c, size_t n); void *memcpy(void *d, const void *s, size_t n);
void *memmove(void *d, const void *s, size_t n); int memcmp(const void *x, const void *y, size_t n);
#endif

const uint8_t SMK_KEY_C1[SMK_NKEY] = {
    0x10, 0x20, 0x30, 0x40, 0x50, 0x60, 0x70, 0x80, 0x90, 0xA0, 0xC0, 0xD0, 0xE0, 0xF0, 0xB0, 0x11, 0x21, 0x31, 0x41, 0x51,
    0x61, 0x71, 0x81, 0x91, 0xA1, 0xB1, 0xC1, 0xD1, 0xE1, 0xF1, 0x64, 0x74, 0x84, 0x94, 0xA4, 0xB4, 0xC4 };
const uint8_t SMK_KEY_C2[SMK_NKEY] = {
    0x52, 0x72, 0x92, 0xB2, 0xD2, 0xF2, 0xE2, 0xC2, 0xA2, 0x82, 0x62, 0x42, 0x22, 0x12, 0x32, 0x33, 0x43, 0x53, 0x63, 0x73,
    0x83, 0x93, 0xA3, 0xB3, 0xC3, 0xD3, 0xE3, 0x23, 0x13, 0x14, 0x24, 0x34, 0x44, 0x54, 0xD4, 0xF4, 0xE4 };
const uint8_t SMK_BTN_POS[SMK_NBTN] = { 0x26, 0x76, 0x96, 0x56, 0x66, 0x36, 0x75, 0x65, 0x25, 0x45, 0x15, 0x86, 0x95, 0x55, 0x85, 0x35, 0x16, 0x46 };
const uint8_t SMK_ENC_POS[SMK_NENC][2] = { {0x97, 0xA7}, {0x37, 0x47}, {0x17, 0x27}, {0xB7, 0xC7}, {0x57, 0x67}, {0x77, 0x87}, {0xD7, 0xE7}, {0xF7, 0x07} };
const uint8_t SMK_LED_GROUP[SMK_NLED] = { 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1 };
const uint8_t SMK_LED_BIT[SMK_NLED] = { 12, 2, 0, 0, 13, 13, 2, 1, 9, 8, 11, 10, 1, 9, 8, 10, 12, 14, 11 };
const uint8_t SMK_CHAIN_SLOT[SMK_NPAD] = { 0, 15, 14, 13, 12, 11, 10, 9, 1, 2, 3, 4, 5, 6, 7, 8 };
static const uint8_t PAD_A[8] = { 1, 2, 3, 0, 4, 7, 5, 6 }, PAD_B[8] = { 9, 10, 11, 8, 12, 15, 13, 14 };
static const uint8_t FAD_C[4] = { 1, 2, 3, 0 };
static const uint8_t ADC_CH[3] = { 1, 8, 2 };

void smk_cal_default(smk_cal *c)
{
    static const uint16_t P[5] = { 50, 550, 720, 850, 950 }, K[5] = { 5, 640, 800, 920, 980 }, E[5] = { 20, 850, 920, 980, 1010 };
    for (int i = 0; i < SMK_NPAD; i++) memcpy(c->pad[i], P, sizeof P);
    for (int i = 0; i < SMK_NKEY; i++) memcpy(c->key[i], K, sizeof K);
    memcpy(c->pedal, E, sizeof E);
}
static int rising(const uint16_t t[5]) { for (int i = 1; i < 5; i++) if (t[i] <= t[i - 1]) return 0; return 1; }
static uint16_t u16(const uint8_t *p) { return (uint16_t)(p[0] | p[1] << 8); }
int smk_cal_parse(smk_cal *c, const uint8_t *rec, uint32_t n)
{
    smk_cal t;
    if (!rec || n < SMK_CAL_LEN || memcmp(rec + 0x224, "trimdat\0", 8)) return -1;
    for (int i = 0; i < SMK_NPAD; i++) for (int j = 0; j < 5; j++) t.pad[i][j] = u16(rec + 0x008 + 2 * (i * 5 + j));
    for (int i = 0; i < SMK_NKEY; i++) for (int j = 0; j < 5; j++) t.key[i][j] = u16(rec + 0x0A8 + 2 * (i * 5 + j));
    for (int j = 0; j < 5; j++) t.pedal[j] = u16(rec + 0x21A + 2 * j);
    for (int i = 0; i < SMK_NPAD; i++) if (!rising(t.pad[i])) return -1;
    for (int i = 0; i < SMK_NKEY; i++) if (!rising(t.key[i])) return -1;
    if (!rising(t.pedal)) return -1;
    *c = t;
    return 0;
}
int smk_curve(const uint16_t t[5], int x)
{
    if (x <= t[0]) return 1;
    if (x > t[4]) return 1023;
    for (int i = 1; i < 5; i++) if (x <= t[i]) {
        int v = (i - 1) * 256 + (x - t[i - 1]) * 256 / (t[i] - t[i - 1]);
        return v < 1 ? 1 : v > 1023 ? 1023 : v;  /* (the top point gives 1024 by the formula: capped) */ /* (the stock formula gives 0 just above t[0]; the velocity is max(1, v >> 3) anyway) */
    }
    return 1023;
}

enum { K_NONE, K_C1, K_C2, K_BTN, K_EA, K_EB };
static uint8_t pos_kind[SMK_NCOL][SMK_NROW], pos_id[SMK_NCOL][SMK_NROW];
static void pos_set(uint8_t code, uint8_t kind, uint8_t id) { pos_kind[code >> 4][code & 7] = kind; pos_id[code >> 4][code & 7] = id; }
static void pos_build(void)
{
    memset(pos_kind, 0, sizeof pos_kind);
    for (int k = 0; k < SMK_NKEY; k++) { pos_set(SMK_KEY_C1[k], K_C1, (uint8_t)k); pos_set(SMK_KEY_C2[k], K_C2, (uint8_t)k); }
    for (int b = 0; b < SMK_NBTN; b++) pos_set(SMK_BTN_POS[b], K_BTN, (uint8_t)b);
    for (int e = 0; e < SMK_NENC; e++) { pos_set(SMK_ENC_POS[e][0], K_EA, (uint8_t)e); pos_set(SMK_ENC_POS[e][1], K_EB, (uint8_t)e); }
}
void smk_init(smk_t *s, const smk_cal *cal)
{
    memset(s, 0, sizeof *s);
    pos_build();
    if (cal) s->cal = *cal; else smk_cal_default(&s->cal);
    for (int p = 0; p < SMK_NPAD; p++) s->pad_base[p] = SMK_PAD_BASE0;
}

static void ev_push(smk_t *s, uint8_t type, uint8_t id, uint8_t val)
{
    uint8_t h = s->qh, n = (uint8_t)((h + 1u) % SMK_EVQ);
    if (n == s->qt) { s->q_lost++; return; }
    s->q[h].type = type; s->q[h].id = id; s->q[h].val = val;
    s->qh = n;
}
int smk_ev_pop(smk_t *s, smk_ev *e)
{
    if (s->qt == s->qh) return 0;
    *e = s->q[s->qt];
    s->qt = (uint8_t)((s->qt + 1u) % SMK_EVQ);
    return 1;
}

static void key_change(smk_t *s, int k, int second, int closed, uint16_t first)
{
    if (!second) {
        if (closed) { if (s->kstate[k] == 0) { s->kstate[k] = 1; s->kt1[k] = first; } }
        else {
            if (s->kstate[k] == 2) { s->keys &= ~(1ull << k); ev_push(s, SMK_EV_KEY_OFF, (uint8_t)k, 0); }
            s->kstate[k] = 0;
        }
        return;
    }
    if (!closed || s->kstate[k] == 2) return;
    int T = 10;                                                  /* both contacts in the same frame: T = 10 */
    if (s->kstate[k] == 1 && (first >> 4) != (s->kt1[k] >> 4)) T = 10 + (int)(uint16_t)(first - s->kt1[k]);   /* ticks of 0.1 ms; the same frame: T = 10 */
    int x = T > 1022 ? 1 : 1023 - T;
    int v = smk_curve(s->cal.key[k], x) >> 3;
    if (v < 1) v = 1;
    if (v > 127) v = 127;
    s->kstate[k] = 2; s->keys |= 1ull << k;
    ev_push(s, SMK_EV_KEY_ON, (uint8_t)k, (uint8_t)v);
}
static void enc_frame(smk_t *s)
{
    for (int e = 0; e < SMK_NENC; e++) {
        int a = (s->raw[SMK_ENC_POS[e][0] >> 4] >> (SMK_ENC_POS[e][0] & 7)) & 1, b = (s->raw[SMK_ENC_POS[e][1] >> 4] >> (SMK_ENC_POS[e][1] & 7)) & 1;
        uint8_t st = (uint8_t)(a | b << 1);
        if (st == s->enc_pend[e]) { if (s->enc_pc[e] < 255) s->enc_pc[e]++; } else { s->enc_pend[e] = st; s->enc_pc[e] = 1; }
        if (s->enc_pc[e] >= 2 && st != s->enc_st[e]) {
            s->enc_st[e] = st;
            s->enc_hist[e] = (uint8_t)(((s->enc_hist[e] << 2) | st) & 0x3F);
            uint8_t h = s->enc_hist[e];
            int d = (h == 0x07 || h == 0x1E || h == 0x21 || h == 0x38) ? 1 : (h == 0x0B || h == 0x12 || h == 0x2D || h == 0x34) ? -1 : 0;
            s->enc_acc[e] = (int16_t)(s->enc_acc[e] + d * SMK_ENC_SIGN);
        }
    }
}
void smk_rows_in(smk_t *s, uint8_t rows)
{
    if (s->tick < SMK_ROW_LAG) return;
    int col = (int)((s->tick - SMK_ROW_LAG) & 15u);
    s->raw[col] = rows;
    for (int r = 0; r < SMK_NROW; r++) {
        uint8_t kind = pos_kind[col][r];
        if (kind == K_NONE || kind == K_EA || kind == K_EB) continue;
        int cur = (s->deb[col] >> r) & 1, now = (rows >> r) & 1;
        if (now == cur) { s->cnt[col][r] = 0; continue; }
        if (s->cnt[col][r] == 0) s->first[col][r] = s->tick;
        if (++s->cnt[col][r] < (now ? SMK_PRESS_FRAMES : SMK_RELEASE_FRAMES)) continue;
        s->cnt[col][r] = 0; s->deb[col] ^= (uint8_t)(1u << r);
        uint32_t first = s->first[col][r]; int id = pos_id[col][r];
        if (kind == K_BTN) {
            if (now) s->btns |= 1u << id; else s->btns &= ~(1u << id);
            ev_push(s, now ? SMK_EV_BTN_DOWN : SMK_EV_BTN_UP, (uint8_t)id, 0);
        } else key_change(s, id, kind == K_C2, now, first);
    }
    if (col == SMK_NCOL - 1) enc_frame(s);
}
int smk_enc_take(smk_t *s, int e)
{
    if (e < 0 || e >= SMK_NENC) return 0;
    int c = s->enc_acc[e] / 4;
    s->enc_acc[e] = (int16_t)(s->enc_acc[e] - c * 4);
    return c;
}

uint32_t smk_colword(int col, uint16_t led_low, int addr)
{
    uint32_t w = col < 8 ? ~(0x01000000u << col) : ~(0x00010000u << (col - 8));
    uint32_t low = (uint32_t)led_low;
    low = (low & ~(7u << 3)) | ((uint32_t)(addr & 7) << 3);
    return (w & 0xFFFF0000u) | low;
}
static int addr_at(uint32_t t) { return (int)((t / 3u) % 8u); }       /* 24 ticks: 8 addresses x 3 channels */
uint32_t smk_next_word(smk_t *s)
{
    int col = (int)(s->tick & 15u);
    s->cur_group = (uint8_t)((s->tick >> 4) & 1u);
    uint16_t low = 0xFFFFu;
    for (int l = 0; l < SMK_NLED; l++) if (((s->leds >> l) & 1u) && SMK_LED_GROUP[l] == s->cur_group) low = (uint16_t)(low & ~(1u << SMK_LED_BIT[l]));
    return smk_colword(col, low, addr_at(s->tick));
}
int smk_adc_next(smk_t *s)
{
    int idx = (int)(s->tick % 3u);
    s->pend = 1; s->pend_ch = (uint8_t)idx;
    s->pend_addr = (uint8_t)addr_at(s->tick + 24u * 3u - SMK_ADC_LAG);   /* the word latched this tick was shifted at tick - 1 */
    return ADC_CH[idx];
}
int smk_adc_pending(const smk_t *s) { return s->pend; }
void smk_tick_end(smk_t *s) { s->tick++; }

static const uint8_t PAD_ON_LV[SMK_PAD_LEVELS] = { 20, 32, 48, 72 };
void smk_pad_level(smk_t *s, int level) { s->pad_level = (uint8_t)(level < 0 ? 0 : level > 3 ? 3 : level); }
static void pad_feed(smk_t *s, int p, int raw)
{
    if (raw > 1023) raw = 1023;
    int base = s->pad_base[p], on = PAD_ON_LV[s->pad_level & 3];
    unsigned st = s->pad_st[p], rt = s->pad_rt[p], lk = s->pad_lock[p], vly = s->pad_vly[p];
    int h = raw > base ? raw - base : 0;
    if (lk) s->pad_lock[p] = (uint8_t)(lk - 1u);
    if (rt) { unsigned d = rt / SMK_PAD_FADE; rt -= d ? d : 1u; }           /* the guard: the pad's envelope, fading */
    unsigned need = rt + (unsigned)on / 2u > (unsigned)on ? rt + (unsigned)on / 2u : (unsigned)on;
    int hit = st == 0 && !lk && (unsigned)h > need && (unsigned)raw >= vly + (unsigned)on;
    s->pad_rt[p] = (uint16_t)((unsigned)h > rt ? (unsigned)h : rt);          /* (it rises with every reading above it) */
    if (st == 0) {
        if ((unsigned)raw < vly) s->pad_vly[p] = (uint16_t)raw;              /* the valley since the release */
        if (hit) { s->pad_st[p] = 1; s->pad_peak[p] = (int16_t)raw; return; }
        if (base > raw + 2 * on) s->pad_base[p] = (int16_t)(base - 1);        /* far above the rest (power-on: 100): down at once */
        else if (!lk && h <= on && rt < (unsigned)on && ++s->pad_bc[p] >= SMK_PAD_BASEN) {
            s->pad_bc[p] = 0;                                                /* quiet: the baseline follows the rest, slowly, both ways */
            if (raw > base) s->pad_base[p] = (int16_t)(base + 1); else if (raw < base) s->pad_base[p] = (int16_t)(base - 1);
        }
        return;
    }
    if (st < 0x80u) {                                                        /* the peak: until the force falls, or the window ends */
        int pk = s->pad_peak[p];
        if (raw >= pk && st + 1u < SMK_PAD_PEAKMAX) { s->pad_peak[p] = (int16_t)raw; s->pad_st[p] = (uint8_t)(st + 1u); return; }
        if (raw > pk) { pk = raw; s->pad_peak[p] = (int16_t)pk; }
        s->pad_st[p] = 0x80; s->pad_low[p] = 0; s->pad_lock[p] = SMK_PAD_LOCKN;
        int v = smk_curve(s->cal.pad[p], pk) >> 3;
        if (v < 1) v = 1;
        if (v > 127) v = 127;
        s->pads_down |= 1u << p;
        ev_push(s, SMK_EV_PAD_ON, (uint8_t)p, (uint8_t)v);
        return;
    }
    {   int pr = raw <= 512 ? raw >> 4 : (raw - 512) / 4 + 32;               /* held: the stock pressure formula */
        s->pad_press[p] = (uint8_t)(pr > 127 ? 127 : pr);
    }
    if (raw < base + on / 2) {
        if (++s->pad_low[p] >= SMK_PAD_RELN) {
            s->pad_st[p] = 0; s->pad_press[p] = 0; s->pad_vly[p] = (uint16_t)raw; s->pads_down &= ~(1u << p);
            ev_push(s, SMK_EV_PAD_OFF, (uint8_t)p, 0);
        }
    } else s->pad_low[p] = 0;
}
static void fader_feed(smk_t *s, int i, int raw)
{
    uint16_t *h = s->fad_raw[i];
    h[2] = h[1]; h[1] = h[0]; h[0] = (uint16_t)raw;
    int m;
    if (s->fad_n[i] < 3) { m = raw; if (s->fad_n[i] == 0) s->fad_f[i] = (int32_t)raw << 4; s->fad_n[i]++; }
    else { int a = h[0], b = h[1], c = h[2]; m = a < b ? (b < c ? b : (a < c ? c : a)) : (a < c ? a : (b < c ? c : b)); }
    s->fad_f[i] += (((int32_t)m << 4) - s->fad_f[i]) / 4;
    int v = (int)((s->fad_f[i] * 127 + 8184) / 16368);
    if (v < 0) v = 0;
    if (v > 127) v = 127;
    int o = s->fad_out[i];
    if (s->fad_n[i] == 1 || v - o >= 2 || o - v >= 2 || (v == 0 && o != 0) || (v == 127 && o != 127)) s->fad_out[i] = (uint8_t)v;
}
static void pitch_feed(smk_t *s, int raw)
{
    if (!s->pitch_init) { s->pitch_init = 1; s->pitch_c = raw; s->pitch_lo = raw - 90; s->pitch_hi = raw + 90; }
    int32_t d = raw - s->pitch_c;
    if (raw < s->pitch_lo) s->pitch_lo = raw;
    if (raw > s->pitch_hi) s->pitch_hi = raw;
    if (d > -13 && d < 13) {
        if (++s->pitch_rest_n >= 64) { s->pitch_rest_n = 0; if (d > 0) s->pitch_c++; else if (d < 0) s->pitch_c--; }
        s->pitch_out = 8192; return;
    }
    s->pitch_rest_n = 0;
    int32_t v;
    if (d > 0) { int32_t span = s->pitch_hi - s->pitch_c - 12; if (span < 1) span = 1; v = 8192 + (d - 12) * 8191 / span; }
    else { int32_t span = s->pitch_c - s->pitch_lo - 12; if (span < 1) span = 1; v = 8192 - ((-d) - 12) * 8192 / span; }
    s->pitch_out = (uint16_t)(v < 0 ? 0 : v > 16383 ? 16383 : v);
}
static void mod_feed(smk_t *s, int raw)
{
    if (!s->mod_init) { s->mod_init = 1; s->mod_rest = raw; s->mod_lo = raw - 100; }
    if (raw > s->mod_rest) s->mod_rest = raw;
    if (raw < s->mod_lo) s->mod_lo = raw;
    int32_t span = s->mod_rest - s->mod_lo, d = s->mod_rest - raw;
    if (span < 1) span = 1;
    int32_t v = d <= 6 ? 0 : d * 127 / span;
    s->mod_out = (uint8_t)(v > 127 ? 127 : v);
}
void smk_adc_in(smk_t *s, int raw)
{
    if (!s->pend) return;
    s->pend = 0;
    if (raw < 0) { s->adc_miss++; return; }
    int a = s->pend_addr & 7;
    switch (s->pend_ch) {
    case 0: pad_feed(s, PAD_A[a], raw); break;
    case 1: pad_feed(s, PAD_B[a], raw); break;
    default:
        if (a < 4) fader_feed(s, FAD_C[a], raw);
        else if (a == 4) pitch_feed(s, raw);
        else if (a == 5) mod_feed(s, raw);
        else if (a == 6) s->pedal_raw = (uint16_t)raw;
        else s->batt_raw = (uint16_t)raw;
    }
}
int smk_fader(const smk_t *s, int i) { return i >= 0 && i < SMK_NFADER ? s->fad_out[i] : 0; }
int smk_pitch(const smk_t *s) { return s->pitch_init ? s->pitch_out : 8192; }
int smk_mod(const smk_t *s) { return s->mod_out; }

void smk_led_set(smk_t *s, int led, int on)
{
    if (led < 0 || led >= SMK_NLED) return;
    if (on) s->leds |= 1u << led; else s->leds &= ~(1u << led);
}
void smk_pad_rgb(smk_t *s, int pad, uint8_t r, uint8_t g, uint8_t b)
{
    if (pad < 0 || pad >= SMK_NPAD) return;
    if (s->rgb[pad][0] != r || s->rgb[pad][1] != g || s->rgb[pad][2] != b) s->rgb_dirty = 1;
    s->rgb[pad][0] = r; s->rgb[pad][1] = g; s->rgb[pad][2] = b;
}
int smk_pad_frame(smk_t *s, uint8_t out[420])
{
    memset(out, 0, 36);
    for (int p = 0; p < SMK_NPAD; p++) {
        uint8_t *o = out + 36 + 24 * SMK_CHAIN_SLOT[p];
        const uint8_t c[3] = { s->rgb[p][1], s->rgb[p][0], s->rgb[p][2] };   /* GRB */
        for (int i = 0; i < 3; i++) for (int b = 7; b >= 0; b--) *o++ = (c[i] >> b) & 1 ? 0xF0 : 0xC0;
    }
    int d = s->rgb_dirty; s->rgb_dirty = 0;
    return d;
}

const smk_lcd_step SMK_LCD_INIT[] = {
    { 0x11, 0, { 0 }, 120 },
    { 0x36, 1, { 0x00 }, 0 }, { 0x3A, 1, { 0x05 }, 0 },
    { 0xB2, 5, { 0x0C, 0x0C, 0x00, 0x33, 0x33 }, 0 }, { 0xB7, 1, { 0x35 }, 0 }, { 0xBB, 1, { 0x32 }, 0 }, { 0xC2, 1, { 0x01 }, 0 },
    { 0xC3, 1, { 0x15 }, 0 }, { 0xC4, 1, { 0x20 }, 0 }, { 0xC6, 1, { 0x0F }, 0 }, { 0xD0, 2, { 0xA4, 0xA1 }, 0 },
    { 0xE0, 14, { 0xD0, 0x08, 0x0E, 0x09, 0x09, 0x05, 0x31, 0x33, 0x48, 0x17, 0x14, 0x15, 0x31, 0x34 }, 0 },
    { 0xE1, 14, { 0xD0, 0x08, 0x0E, 0x09, 0x09, 0x05, 0x31, 0x33, 0x48, 0x17, 0x14, 0x15, 0x31, 0x34 }, 0 },
    { 0x21, 0, { 0 }, 0 },
};
const int SMK_LCD_INIT_N = (int)(sizeof SMK_LCD_INIT / sizeof SMK_LCD_INIT[0]);
