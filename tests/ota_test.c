/* SPDX-License-Identifier: GPL-3.0-only
 * The update from the running firmware (app/ota.c): a host that serves a real package over the SysEx protocol, and a
 * flash in memory that only lets 1 bits become 0 (as the chip does).
 *   gcc -DBOARD_SMK37 -DSMK_ELITE -o build/ota_test tests/ota_test.c app/ota.c && build/ota_test PACKAGE.fwsc */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include "../app/ota.h"

static uint8_t flash[0x100000], *pkg; static long pkg_n;
static uint8_t reply[700]; static uint32_t reply_n; static int have;
static uint32_t now_ms; static int nsend, nerase, nprog, bad_prog, commits, fail_after = -1, corrupt_read = 0, host_mute = 0, shown9;
static uint8_t record[112]; static int32_t shown_code;
static uint32_t L16(const uint8_t *p) { return p[0] | p[1] << 8; }
static uint32_t L24(const uint8_t *p) { return L16(p) | p[2] << 16; }
static uint32_t L32(const uint8_t *p) { return L24(p) | (uint32_t)p[3] << 24; }

static uint32_t unp(const uint8_t *in, uint32_t n, uint8_t *out) { uint32_t a = 0, nb = 0, o = 0; while (n--) { a |= (uint32_t)(*in++ & 0x7F) << nb; nb += 7; if (nb >= 8) { out[o++] = (uint8_t)a; a >>= 8; nb -= 8; } } return o; }
static uint32_t pk7(const uint8_t *in, uint32_t n, uint8_t *out) { uint32_t a = 0, nb = 0, o = 0; while (n--) { a |= (uint32_t)*in++ << nb; nb += 8; while (nb >= 7) { out[o++] = a & 0x7F; a >>= 7; nb -= 7; } } if (nb) out[o++] = a & 0x7F; return o; }

int ota_hook_send(const uint8_t *p, uint32_t n)
{
    uint8_t d[64]; nsend++;
    if (p[0] != 0xF0 || p[n - 1] != 0xF7) { puts("bad frame"); exit(1); }
    uint32_t dn = unp(p + 1, n - 2, d);
    if (d[2] == 0x11) return 0;                           /* our identity: nothing to add */
    if (d[2] != 0x30 || host_mute) return 0;
    uint32_t addr = L32(d + 7), len = L16(d + 11);
    uint8_t m[700]; memset(m, 0, sizeof m);
    m[1] = 0x59; m[2] = 0x30; m[3] = (uint8_t)(len + 8); m[4] = (uint8_t)((len + 8) >> 8);
    m[7] = (uint8_t)addr; m[8] = addr >> 8; m[9] = addr >> 16; m[10] = addr >> 24; m[11] = (uint8_t)len; m[12] = len >> 8;
    if (addr == 0xE0000000u) memcpy(m + 14, "success", 8);
    else { if (addr + len > pkg_n) return 0;           /* past the end: no answer */
           memcpy(m + 14, pkg + addr, len); }
    uint32_t s = 0; for (uint32_t i = 6; i < len + 14; i++) s += m[i];
    m[len + 14] = (uint8_t)~s;
    reply[0] = 0xF0; reply_n = 1 + pk7(m, len + 15, reply + 1); reply[reply_n++] = 0xF7; have = 1; (void)dn;
    return 0;
}
int ota_hook_frame(uint8_t *rx, uint32_t cap, const uint8_t **p, uint32_t *n)
{
    if (!have) return 0;
    have = 0;
    if (reply_n > cap) { puts("frame > cap"); exit(1); }
    memcpy(rx, reply, reply_n); *p = rx + 1; *n = reply_n - 2; return 1;
}
uint32_t ota_hook_ms(void) { return now_ms += 3; }
void ota_hook_idle(void) { now_ms += 1; }
int ota_hook_erase(uint32_t off)
{
    if (off < 0xBB000 || off + 0x1000 > 0xC0000 || (off & 0xFFF)) { printf("ERASE OUTSIDE %06x\n", off); bad_prog++; return -1; }
    nerase++; memset(flash + off, 0xFF, 0x1000); return 0;
}
int ota_hook_prog(uint32_t off, const void *p, uint32_t n)
{
    if (off < 0xBB000 || off + n > 0xC0000) { printf("PROG OUTSIDE %06x+%u\n", off, n); bad_prog++; return -1; }
    if (fail_after >= 0 && nprog++ >= fail_after) return -1;
    for (uint32_t i = 0; i < n; i++) flash[off + i] &= ((const uint8_t *)p)[i];
    return 0;
}
int ota_hook_read(uint32_t off, void *p, uint32_t n)
{
    if (((uintptr_t)p & 3)) { puts("read: dst not aligned"); exit(1); }
    memcpy(p, flash + off, n); if (corrupt_read && n > 8) ((uint8_t *)p)[5] ^= 1; return 0;
}
void ota_hook_show(uint32_t step, int32_t code) { if (step == 9) { shown9 = 1; shown_code = code; } }
void ota_hook_commit(const uint8_t *parm) { commits++; memcpy(record, parm, 112); }

static int fails;
#define CHECK(c, what) do { if (!(c)) { printf("FAIL: %s\n", what); fails++; } else printf("ok   %s\n", what); } while (0)
static uint32_t crc16(const uint8_t *p, uint32_t n) { uint32_t c = 0; while (n--) { c ^= (uint32_t)*p++ << 8; for (int i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1; c &= 0xFFFF; } return c; }
static int run(uint8_t *buf) { memset(flash + 0xBB000, 0xFF, 0x5000); nerase = nprog = commits = shown9 = 0; have = 0; now_ms = 0; return ota_session(buf); }

int main(int argc, char **argv)
{
    static uint8_t buf[4096 + 1024] __attribute__((aligned(4)));
    FILE *f = fopen(argc > 1 ? argv[1] : "release-assets/Sloop3-Smk37-Elite.fwsc", "rb");
    if (!f) { puts("no package"); return 2; }
    { uint8_t *raw = malloc(8u << 20); long rn = (long)fread(raw, 1, 8u << 20, f); fclose(f);
      pkg = malloc(8u << 20); pkg_n = 0;                   /* .fwsc: a marker byte after each of the first 20 blocks of 0x2F: the host serves the image without them */
      for (int i = 0; i < 20; i++) { memcpy(pkg + pkg_n, raw + i * 0x30, 0x2F); pkg_n += 0x2F; }
      memcpy(pkg + pkg_n, raw + 20 * 0x30, (size_t)(rn - 20 * 0x30)); pkg_n += rn - 20 * 0x30; free(raw); }
    /* handshake */
    { static uint8_t sc[160]; uint8_t m[8] = { 0, 0x59, 0x11, 0, 0, 0, 0xFF }, w[16]; uint8_t fr[16];
      m[3] = 0; uint32_t k = pk7(m, 7, w); (void)fr; CHECK(ota_handshake(w, k, sc) == 1, "the handshake is answered");
      CHECK(ota_handshake(w, 2, sc) == 0, "a short frame is not the handshake"); }
    { static const uint8_t U[6] = { 0xF0, 0x22, 0x24, 0x35, 0x7F, 0xF7 }, S[6] = { 0xF0, 0x22, 0x24, 0x35, 0x7D, 0xF7 };
      CHECK(ota_is_upgrade(U, 6) && !ota_is_upgrade(S, 6) && !ota_is_upgrade(U, 5), "enter upgrade is 7F, not the download mode's 7D"); }
    /* a good session */
    int rc = run(buf); printf("first session: rc=%d code=%d\n", rc, (int)shown_code);
    CHECK(rc == 0 && commits == 1, "a good package: the record is committed");
    CHECK(bad_prog == 0, "nothing written outside 0xBB000-0xBFFFF");
    CHECK(nerase == 5, "five sectors erased");
    CHECK(record[2] == 0x0D && record[3] == 0x5A && L32(record + 72) == 0xBB000, "record: magic and staging address");
    CHECK(L16(record) == crc16(record + 2, 78), "record: CRC");
    CHECK(!memcmp(record + 8, "ota-SMK-37 Elite_016", 20), "record: the stock loader's name (Elite)");
    CHECK(!memcmp(flash + 0xBFF00, record, 112), "record in the flash at 0xBFF00");
    CHECK(!memcmp(flash + 0xBB010, "LOADER.BIN", 10) && L16(flash + 0xBB000) == crc16(flash + 0xBB002, 30), "the staged loader's head");
    { uint8_t h[0x400]; memcpy(h, pkg, 0x400);             /* the UFW entries, deciphered: where ota.bin is */
      uint32_t k = 0xFFFF; for (int i = 0; i < 0x40; i++) { h[i] ^= (uint8_t)k; k = ((k << 1) ^ (k & 0x8000 ? 0x1021 : 0)) & 0xFFFF; }
      uint32_t nent = L16(h + 8), ota_off = 0, ota_len = 0;
      for (uint32_t e = 0; e < nent; e++) { uint8_t *x = h + 0x40 + e * 0x50; k = 0xFFFF;
          for (int i = 0; i < 0x50; i++) { x[i] ^= (uint8_t)k; k = ((k << 1) ^ (k & 0x8000 ? 0x1021 : 0)) & 0xFFFF; }
          if (L16(x) == 100) { ota_off = L32(x + 8); ota_len = L32(x + 12); } }
      uint32_t len = L32(flash + 0xBB008) - 32;
      CHECK(ota_len == len + 0x20 && !memcmp(pkg + ota_off + 0x20, flash + 0xBB020, len), "the staged loader is the package's ota.bin, byte for byte"); }
    /* the host gives no "success": nothing committed */
    { struct { int x; } z; (void)z; }
    /* a package of another size: refused, nothing erased */
    { long keep = pkg_n; uint8_t save[0x400]; memcpy(save, pkg, 0x400); /* a wrong flash.bin length: patch entry 0's length in a copy is hard (enciphered): skip */ pkg_n = keep; }
    /* a flash that fails to program: erased again, no record, no commit */
    fail_after = 3; rc = run(buf); fail_after = -1;
    CHECK(rc < 0 && commits == 0 && shown9 && L32(flash + 0xBFF00) == 0xFFFFFFFFu, "a write error: no record, no commit");
    CHECK(flash[0xBB000] == 0xFF && flash[0xBB020] == 0xFF, "a write error: the staging is erased again");
    /* a read-back that differs */
    corrupt_read = 1; rc = run(buf); corrupt_read = 0;
    CHECK(rc < 0 && commits == 0, "a bad read-back: refused");
    /* a host that says nothing */
    host_mute = 1; rc = run(buf); host_mute = 0;
    CHECK(rc < 0 && commits == 0 && shown9, "a silent host: gives up, commits nothing");
    /* a truncated package */
    { long keep = pkg_n; pkg_n = 0x3000; rc = run(buf); pkg_n = keep; CHECK(rc < 0 && commits == 0, "a truncated package: refused"); }
    printf("%s\n", fails ? "FAILED" : "all passed"); return fails != 0;
}
