/* SPDX-License-Identifier: GPL-3.0-only
 * The SMK-37 board, first part: the time base (timer 0, as the FM-1), the display (ST7789V, 240 x 240, SPI1 group A) with the
 * FM-1's board.h interface, and the pad LEDs (WS2812 by SPI1 group B, in the gaps between the display's transfers).
 * Facts: fm1-to-smk37 docs/01-hardware.md sections 3 and 4. Written for this project; the font is the FM-1 board's own. */
#include "smk_regs.h"
#include "smk_hw.h"
#include "../fm1/board.h"

static uint32_t lsb_mhz = 60;
void time_init(uint32_t lsb)
{
    lsb_mhz = lsb ? lsb : 60;
    SMK_T0_CON = 0x4000u; SMK_T0_CNT = 0; SMK_T0_PRD = 0xFFFFFFFFu; SMK_T0_CON = 1;
}
uint32_t time_ticks(void) { return SMK_T0_CNT; }
uint32_t time_mhz(void) { return lsb_mhz; }
void time_wait_us(uint32_t us)
{
    while (us > 1000u) { time_wait_us(1000u); us -= 1000u; }
    uint32_t t0 = SMK_T0_CNT, n = us * lsb_mhz;
    while ((uint32_t)(SMK_T0_CNT - t0) < n) ;
}

/* ---------------------------------------------------------------- the display */
static void cs(int level) { if (level) SMK_G(PC, SMK_G_OUT) |= 1u << SMK_LCD_CS_N; else SMK_G(PC, SMK_G_OUT) &= ~(1u << SMK_LCD_CS_N); }
static void dc(int level) { if (level) SMK_G(PB, SMK_G_OUT) |= 1u << SMK_LCD_DC_N; else SMK_G(PB, SMK_G_OUT) &= ~(1u << SMK_LCD_DC_N); }
static void spi_wait(void)
{
    uint32_t t0 = SMK_T0_CNT;
    while (!(SMK_SPI1_CON & (1u << 15))) if ((uint32_t)(SMK_T0_CNT - t0) > 20000u * lsb_mhz) break;
    SMK_SPI1_CON |= 1u << 14;
}
static void spi_byte(uint8_t b) { SMK_SPI1_BUF = b; spi_wait(); }
static void lcd_cmd(uint8_t c) { dc(0); cs(0); spi_byte(c); cs(1); }
static void lcd_data(const uint8_t *d, int n) { dc(1); cs(0); while (n--) spi_byte(*d++); cs(1); }
static void lcd_dma(const void *p, uint32_t n)
{
    dc(1); cs(0);
    const uint8_t *b = (const uint8_t *)p;
    while (n) {
        uint32_t k = n > 0x8000u ? 0x8000u : n;
        SMK_SPI1_CON &= ~(1u << 12);
        SMK_SPI1_ADR = SMK_DMA_PTR(b); SMK_SPI1_CNT = k; spi_wait();
        b += k; n -= k;
    }
    cs(1);
}
static void lcd_window(int x, int y, int w, int h)              /* no window offset on this panel */
{
    uint8_t d[4];
    lcd_cmd(0x2A); d[0] = 0; d[1] = (uint8_t)x; d[2] = 0; d[3] = (uint8_t)(x + w - 1); lcd_data(d, 4);
    lcd_cmd(0x2B); d[0] = 0; d[1] = (uint8_t)y; d[2] = 0; d[3] = (uint8_t)(y + h - 1); lcd_data(d, 4);
    lcd_cmd(0x2C);
}
#ifdef SMK_MOCK
#define BOOTBSS
#else
#define BOOTBSS __attribute__((section(".bootbss")))   /* (written whole before each DMA) */
#endif
static uint16_t line[240] __attribute__((aligned(4)));
void lcd_fill(int x, int y, int w, int h, uint16_t rgb565)
{
    for (int i = 0; i < w; i++) line[i] = (uint16_t)((rgb565 >> 8) | (rgb565 << 8));
    lcd_window(x, y, w, h);
    dc(1);
    for (int r = 0; r < h; r++) lcd_dma(line, (uint32_t)w * 2u);
}
static int tile_on;
int lcd_tile_busy(void)
{
    if (!tile_on) return 0;
    if (!(SMK_SPI1_CON & (1u << 15))) return 1;
    SMK_SPI1_CON |= 1u << 14;
    cs(1);
    tile_on = 0;
    return 0;
}
void lcd_tile_start(int x, int y, int w, int h, const void *px)
{
    {   uint32_t t0 = SMK_T0_CNT;
        while (lcd_tile_busy()) if ((uint32_t)(SMK_T0_CNT - t0) > 30000u * lsb_mhz) { SMK_SPI1_CON |= 1u << 14; cs(1); tile_on = 0; break; }
    }
    lcd_window(x, y, w, h);
    dc(1); cs(0);
    SMK_SPI1_CON &= ~(1u << 12);
    SMK_SPI1_ADR = SMK_DMA_PTR(px); SMK_SPI1_CNT = (uint32_t)(w * h * 2);
    tile_on = 1;
}
void lcd_init(void)
{
    SMK_G(PC, SMK_G_OUT) |= 1u << SMK_LCD_CS_N; SMK_G(PC, SMK_G_DIR) &= ~(1u << SMK_LCD_CS_N);
    dc(0); SMK_G(PB, SMK_G_DIR) &= ~(1u << SMK_LCD_DC_N);
    SMK_G(PB, SMK_G_OUT) &= ~((1u << SMK_LCD_CLK_N) | (1u << SMK_LCD_MOSI_N)); SMK_G(PB, SMK_G_DIR) &= ~((1u << SMK_LCD_CLK_N) | (1u << SMK_LCD_MOSI_N));
    SMK_IOMAP_CON1 &= ~(1u << 4);                              /* SPI1 on its group A: CLK PB6, MOSI PB7 */
    SMK_SPI1_CON = 0x4021u; SMK_SPI1_BAUD = 4;                 /* about 12 MHz */
    time_wait_us(100000);
    for (int i = 0; i < SMK_LCD_INIT_N; i++) {
        const smk_lcd_step *s = &SMK_LCD_INIT[i];
        lcd_cmd(s->cmd);
        if (s->n) lcd_data(s->d, s->n);
        if (s->wait_ms) time_wait_us((uint32_t)s->wait_ms * 1000u);
    }
    lcd_fill(0, 0, 240, 240, 0x0000);
    lcd_cmd(0x29);                                             /* DISPON; no backlight pin: it is lit whenever the unit is on */
}

/* our own 5 x 7 font: seven rows of five bits, the leftmost pixel in bit 4 */
static const char FONT_CH[] = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ .:-+/%=x()<>";
static const uint8_t FONT[][7] = {
    {14,17,19,21,25,17,14},{4,12,4,4,4,4,14},{14,17,1,2,4,8,31},{30,1,1,14,1,1,30},{2,6,10,18,31,2,2},
    {31,16,30,1,1,17,14},{6,8,16,30,17,17,14},{31,1,2,4,8,8,8},{14,17,17,14,17,17,14},{14,17,17,15,1,2,12},
    {14,17,17,31,17,17,17},{30,17,17,30,17,17,30},{14,17,16,16,16,17,14},{28,18,17,17,17,18,28},{31,16,16,30,16,16,31},
    {31,16,16,30,16,16,16},{14,17,16,23,17,17,15},{17,17,17,31,17,17,17},{14,4,4,4,4,4,14},{7,2,2,2,2,18,12},
    {17,18,20,24,20,18,17},{16,16,16,16,16,16,31},{17,27,21,21,17,17,17},{17,17,25,21,19,17,17},{14,17,17,17,17,17,14},
    {30,17,17,30,16,16,16},{14,17,17,17,21,18,13},{30,17,17,30,20,18,17},{15,16,16,14,1,1,30},{31,4,4,4,4,4,4},
    {17,17,17,17,17,17,14},{17,17,17,17,17,10,4},{17,17,17,21,21,21,10},{17,17,10,4,10,17,17},{17,17,10,4,4,4,4},
    {31,1,2,4,8,16,31},{0,0,0,0,0,0,0},{0,0,0,0,0,12,12},{0,12,12,0,12,12,0},{0,0,0,31,0,0,0},
    {0,4,4,31,4,4,0},{1,2,2,4,8,8,16},{24,25,2,4,8,19,3},{0,0,31,0,31,0,0},{0,0,17,10,4,10,17},
    {2,4,8,8,8,4,2},{8,4,2,2,2,4,8},{2,4,8,16,8,4,2},{8,4,2,1,2,4,8},
};
/* one character at pixel (x, y), the 5 x 7 font scaled by 2 (a 12 x 16 cell) or 3 (18 x 24): in bands that fit `line` */
void lcd_char(int x, int y, char c, uint16_t fg, uint16_t bg, int scale)
{
    uint16_t f = (uint16_t)((fg >> 8) | (fg << 8)), b = (uint16_t)((bg >> 8) | (bg << 8));
    int w = 6 * scale, h = 8 * scale;
    if (c >= 'a' && c <= 'z' && c != 'x') c = (char)(c - 32);
    int g = 36;
    for (int i = 0; FONT_CH[i]; i++) if (FONT_CH[i] == c) { g = i; break; }
    int band = 240 / w;                                        /* rows a band: `line` is the one buffer (it holds 240 pixels) */
    for (int y0 = 0; y0 < h; y0 += band) {
        int n = h - y0 < band ? h - y0 : band;
        for (int yy = y0; yy < y0 + n; yy++) for (int xx = 0; xx < w; xx++) {
            int on = 0, fx = (xx - (scale >> 1)) / scale, fy = (yy - (scale >> 1)) / scale;   /* a margin round the glyph */
            if (xx >= (scale >> 1) && yy >= (scale >> 1) && fx < 5 && fy < 7) on = (FONT[g][fy] >> (4 - fx)) & 1;
            line[(yy - y0) * w + xx] = on ? f : b;
        }
        lcd_window(x, y + y0, w, n);
        lcd_dma(line, (uint32_t)(w * n * 2));
    }
}
void lcd_text(int col, int row, const char *s, uint16_t fg, uint16_t bg)
{
    for (; *s && col < 20; s++, col++) lcd_char(col * 12, row * 16, *s, fg, bg, 2);
}


/* ---------------------------------------------------------------- the pad LEDs */
/* The LEDs and the display share SPI1 on two pin groups. Never switch the group while a DMA runs: wait for the display's
 * tile to end (CS high), switch, send the 420-byte frame, wait, switch back and restore the display's baud rate. */
#define led_frame ((uint8_t *)line)                          /* the display's line buffer, which both use one at a time (the flush waits for its DMA) */
_Static_assert(sizeof line >= 420, "the pad frame lives in the line buffer");
int smk_pad_flush(void)
{
    smk_t *s = smk_hw_state();
    if (lcd_tile_busy()) return 0;
    if (!smk_pad_frame(s, led_frame)) return 0;                /* not changed */
    SMK_G(SMK_LED_MOSI_P, SMK_G_OUT) &= ~(1u << SMK_LED_MOSI_N);
    SMK_IOMAP_CON1 |= 1u << 4; SMK_SPI1_BAUD = 8;
    SMK_SPI1_CON &= ~(1u << 12);
    for (int i = 0; i < 7; i++) { SMK_SPI1_ADR = SMK_DMA_PTR(led_frame); SMK_SPI1_CNT = 36u; spi_wait(); }   /* (a long reset first: ~250 bytes of zeros, as docs/08-pitfalls says; newer WS2812 parts
                                                                  need more than the stock 36, a glitch shifts the chain: a pad shows its neighbour's colour). The frame's own 36 zeros are the first of it */
    SMK_SPI1_ADR = SMK_DMA_PTR(led_frame); SMK_SPI1_CNT = 420u;
    spi_wait();
    SMK_IOMAP_CON1 &= ~(1u << 4); SMK_SPI1_BAUD = 4;
    SMK_G(SMK_LED_MOSI_P, SMK_G_OUT) &= ~(1u << SMK_LED_MOSI_N);    /* PC10 low between frames: the latch time is always met */
    SMK_G(SMK_LED_MOSI_P, SMK_G_DIR) &= ~(1u << SMK_LED_MOSI_N);
    return 1;
}
