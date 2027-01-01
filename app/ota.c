/* SPDX-License-Identifier: GPL-3.0-only
 * The update from the running firmware (Sloop3-Smk37 3.5.10). Protocol and staging: SLOOP Pro's firmware/src/ota.c
 * (Felucca: Copyright (C) 2026 Leo Kuroshita (@kurogedelic), Hügelton Instruments, and M. Geisler; GPL-3.0), cut down:
 * only the package's own update loader is accepted (never M-Vave's), and the buffers are the project buffer's.
 *
 * The updater talks SysEx (F0 pack7(00 59 cmd len24 body chk) F7):
 *   cmd 0x11   handshake: we answer our package identity
 *   F0 22 24 35 7F F7   upgrade: ota_session() pulls the package with cmd 0x30 read requests, checks it, stages its
 *              update loader (0xBB000, the stock VM's last five sectors, below BTIF), asks 0xE0000000 ("success"), writes the
 *              UPDATA_PARM record (flash 0xBFF00 and RAM) and resets; the second-stage bootloader runs the loader,
 *              which writes the app area. Nothing is committed before the host's "success"; a failure erases the staging.
 * Runs from the flash window (.xtext.ota): the flash work is done by the hooks, which are RAM code. */
#ifdef BOARD_SMK37
#include "ota.h"

#define XT __attribute__((section(".xtext.ota")))
#ifdef SMK_ELITE
# define OTA_MODEL "SMK-37 Elite"
#else
# define OTA_MODEL "SMK-37 Pro"
#endif
#define OTA_ID "ota-" OTA_MODEL "_016"            /* the record's name: the stock loader's (M-Vave's tools know it); ours names itself */
#define OTA_AREA 0x000BB000u                       /* the staged loader: 5 x 4 KiB, the stock VM's last sectors */
#define OTA_AREA_LEN 0x5000u
#define OTA_RES (OTA_AREA + OTA_AREA_LEN - 0x100u) /* 0xBFF00: the record, 4K boundary - 256 (the SPL scans there) */
#define OTA_FL_LEN 0x9D000u                        /* flash.bin of an SMK-37 package */
#define OTA_E_FL_LEN (-15)

struct ob {                                        /* in sbuf */
    uint8_t rx[704];                               /* a SysEx from the host (up to 605 bytes) */
    uint8_t dec[640];                              /* decoded host message */
    uint8_t msg[40], wire[52];
    uint8_t hdr[0x400], b[512];
    uint8_t parm[112], back[112];
    uint32_t deadline;
};

XT static uint32_t rd16(const uint8_t *p) { return (uint32_t)p[0] | (uint32_t)p[1] << 8; }
XT static uint32_t rd24(const uint8_t *p) { return rd16(p) | (uint32_t)p[2] << 16; }
XT static uint32_t rd32(const uint8_t *p) { return rd24(p) | (uint32_t)p[3] << 24; }
XT static void wr16(uint8_t *p, uint32_t v) { p[0] = (uint8_t)v; p[1] = (uint8_t)(v >> 8); }
XT static void wr32(uint8_t *p, uint32_t v) { wr16(p, v); wr16(p + 2, v >> 16); }

XT static uint32_t crc16(const uint8_t *p, uint32_t n, uint32_t c)   /* poly 0x1021, init 0 */
{
    while (n--) {
        c ^= (uint32_t)*p++ << 8;
        for (uint32_t i = 0; i < 8u; i++) c = c & 0x8000u ? (c << 1) ^ 0x1021u : c << 1;
        c &= 0xFFFFu;
    }
    return c;
}
XT static void jl_enc(uint8_t *p, uint32_t n)        /* the UFW header's cipher, key 0xFFFF */
{
    uint32_t k = 0xFFFFu;
    while (n--) { *p++ ^= (uint8_t)k; k = ((k << 1) ^ (k & 0x8000u ? 0x1021u : 0u)) & 0xFFFFu; }
}
XT static uint32_t pack7(const uint8_t *in, uint32_t n, uint8_t *out)   /* 8 to 7 bits, LSB first */
{
    uint32_t acc = 0, nb = 0, o = 0;
    while (n--) {
        acc |= (uint32_t)*in++ << nb; nb += 8u;
        while (nb >= 7u) { out[o++] = (uint8_t)(acc & 0x7Fu); acc >>= 7; nb -= 7u; }
    }
    if (nb) out[o++] = (uint8_t)(acc & 0x7Fu);
    return o;
}
XT static uint32_t unpack7(const uint8_t *in, uint32_t n, uint8_t *out, uint32_t max)
{
    uint32_t acc = 0, nb = 0, o = 0;
    while (n--) {
        acc |= (uint32_t)(*in++ & 0x7Fu) << nb; nb += 7u;
        if (nb >= 8u) { if (o < max) out[o] = (uint8_t)acc; o++; acc >>= 8; nb -= 8u; }
    }
    return o;
}
XT static int memeq(const uint8_t *a, const uint8_t *b, uint32_t n) { while (n--) if (*a++ != *b++) return 0; return 1; }

/* a message to the host; msg, wire: 40 and 52 bytes; body <= 32 */
XT static int send_msg(uint8_t *msg, uint8_t *wire, uint32_t cmd, const uint8_t *body, uint32_t n)
{
    uint32_t s = 0, w;
    msg[0] = 0; msg[1] = 0x59; msg[2] = (uint8_t)cmd; msg[3] = (uint8_t)n; msg[4] = 0; msg[5] = 0;
    for (uint32_t i = 0; i < n; i++) { msg[6 + i] = body[i]; s += body[i]; }
    msg[6 + n] = (uint8_t)~s;
    wire[0] = 0xF0;
    w = 1u + pack7(msg, 7u + n, wire + 1);
    wire[w++] = 0xF7;
    return ota_hook_send(wire, w);
}
XT static void reply_identity(uint8_t *msg, uint8_t *wire)
{
    static const char ID[] = OTA_MODEL "_900";       /* the package's identity (tools/mkfwsc_smk37.py: "<model>_900") */
    uint8_t id[27];
    for (uint32_t i = 0; i < sizeof id; i++) id[i] = i < sizeof ID - 1u ? (uint8_t)ID[i] : 0;
    send_msg(msg, wire, 0x11, id, sizeof id);
}
/* a frame (between F0 and F7) decoded into dec: its length, 0 if it is not the updater's */
XT static uint32_t decode(const uint8_t *p, uint32_t n, uint8_t *dec, uint32_t cap)
{
    uint32_t d = unpack7(p, n, dec, cap), s = 0;
    if (d < 7u || d > cap || dec[0] != 0 || dec[1] != 0x59 || rd24(dec + 3) + 7u != d) return 0;
    for (uint32_t i = 6; i + 1u < d; i++) s += dec[i];
    return (uint8_t)~s == dec[d - 1u] ? d : 0;
}

XT int ota_is_upgrade(const uint8_t *sx, uint32_t n)
{
    static const uint8_t K[6] = { 0xF0, 0x22, 0x24, 0x35, 0x7F, 0xF7 };
    if (n != 6u) return 0;
    for (int i = 0; i < 6; i++) if (sx[i] != K[i]) return 0;
    return 1;
}
XT int ota_handshake(const uint8_t *p, uint32_t n, uint8_t *scratch)
{
    if (n < 2u || n > 16u) return 0;                 /* the handshake is 7 bytes decoded */
    uint32_t d = decode(p, n, scratch, 16u);
    if (d != 7u || scratch[2] != 0x11) return 0;
    reply_identity(scratch + 16, scratch + 64);
    return 1;
}

/* ---- the session */
XT static int rd(struct ob *o, uint32_t addr, uint8_t *dst, uint32_t len)   /* one read request (3 tries x 5 s) */
{
    uint8_t q[8];
    if (o->deadline && (int32_t)(ota_hook_ms() - o->deadline) > 0) return -1;   /* the whole session took too long */
    q[0] = 0; wr32(q + 1, addr); q[5] = (uint8_t)len; q[6] = (uint8_t)(len >> 8); q[7] = 0;
    for (uint32_t tries = 0; tries < 3u; tries++) {
        if (send_msg(o->msg, o->wire, 0x30, q, 8)) return -1;
        for (uint32_t t = ota_hook_ms(); ota_hook_ms() - t < 5000u;) {
            const uint8_t *p; uint32_t n;
            ota_hook_idle();
            if (!ota_hook_frame(o->rx, sizeof o->rx, &p, &n)) continue;
            uint32_t d = decode(p, n, o->dec, sizeof o->dec);
            if (!d) continue;
            if (d == 7u && o->dec[2] == 0x11) { reply_identity(o->msg, o->wire); continue; }
            if (d == len + 15u && o->dec[2] == 0x30 && rd24(o->dec + 3) == len + 8u && rd32(o->dec + 7) == addr &&
                rd24(o->dec + 11) == len) {
                for (uint32_t i = 0; i < len; i++) dst[i] = o->dec[14 + i];
                return 0;
            }
        }
    }
    return -1;
}

/* the staged loader's head (JLFS "LOADER.BIN"), written last */
XT static int stage_head(struct ob *o, uint32_t len)
{
    static const char NAME[16] = "LOADER.BIN";
    uint8_t *h = o->b;
    for (uint32_t i = 0; i < 32u; i++) h[i] = 0;
    wr16(h + 2, 0xFFFFu); wr32(h + 4, OTA_AREA); wr32(h + 8, len + 32u);
    h[12] = 0x41u; h[13] = 0xFFu; wr16(h + 14, 0xFFFFu);
    for (uint32_t i = 0; i < 16u; i++) h[16 + i] = (uint8_t)NAME[i];
    wr16(h, crc16(h + 2, 30, 0));
    return ota_hook_prog(OTA_AREA, h, 32);
}

/* the UFW header and its entries (1 KiB): where flash.bin (entry 0) and ota.bin (entry 100) are. -1 read, -2 CRC */
XT static int ufw(struct ob *o, uint32_t *fl_off, uint32_t *fl_len, uint32_t *ota_off, uint32_t *ota_len)
{
    uint8_t *hdr = o->hdr;
    *fl_off = *fl_len = *ota_off = *ota_len = 0;
    if (rd(o, 0, hdr, 512) || rd(o, 512, hdr + 512, 512)) return -1;
    jl_enc(hdr, 0x40);
    uint32_t nent = rd16(hdr + 8);
    if (crc16(hdr + 2, 0x3E, 0) != rd16(hdr) || nent == 0 || nent > 11u || crc16(hdr + 0x40, nent * 0x50u, 0) != rd16(hdr + 2))
        return -2;
    for (uint32_t i = 0; i < nent; i++) {
        uint8_t *e = hdr + 0x40 + i * 0x50u;
        jl_enc(e, 0x50);
        if (rd16(e) == 0) { *fl_off = rd32(e + 8); *fl_len = rd32(e + 12); }
        if (rd16(e) == 100) { *ota_off = rd32(e + 8); *ota_len = rd32(e + 12); }
    }
    return 0;
}

XT static int stage(struct ob *o)                    /* steps 1..4; 0 = the host said success */
{
    uint8_t *b = o->b;
    uint32_t i, n, ota_off, ota_len, fl_off, fl_len, c, len, own = 0;
    int rc;
    ota_hook_show(1, 0);
    if ((rc = ufw(o, &fl_off, &fl_len, &ota_off, &ota_len)) != 0) return rc;
    if (!fl_off || !ota_off) return -3;
    if (rd(o, ota_off, b, 512)) return -6;
    len = rd32(b + 8);
    if (crc16(b + 2, 30, 0) != rd16(b) || rd32(b + 4) != 0x20u || b[12] != 0x41u || ota_len != len + 0x20u ||
        len > OTA_AREA_LEN - 0x200u || crc16(b + 0x22, 30, 0) != rd16(b + 0x20) || rd32(b + 0x20 + 8) != 0x01C0A800u)
        return -7;
    for (i = 0x48; i + 16u <= 0x48u + 64u && !own; i++)   /* the loader's first literals (crt0_ldr.S) */
        own = memeq(b + i, (const uint8_t *)"FELUCCA-LOADER-1", 16) && rd32(b + 0x20 + 4) <= 0x14000u;
    if (!own) return -7;                              /* M-Vave's own loader, or anything else: not from here */
    if (fl_len != OTA_FL_LEN) return OTA_E_FL_LEN;    /* another board's package: nothing staged, nothing erased */
    ota_hook_show(3, 0);
    if (rd(o, ota_off, b, 512)) return -6;
    c = rd16(b + 2);                                  /* the outer CRC of the body */
    for (i = 0; i < OTA_AREA_LEN; i += 0x1000u)
        if (ota_hook_erase(OTA_AREA + i)) return -8;
    {
        uint32_t crc = 0;
        for (i = 0; i < len; i += n) {
            n = len - i > 512u ? 512u : len - i;
            if (rd(o, ota_off + 0x20u + i, b, n)) return -9;
            crc = crc16(b, n, crc);
            if (ota_hook_prog(OTA_AREA + 32u + i, b, n)) return -10;
        }
        if (crc != c) return -11;
        for (i = 0, crc = 0; i < len; i += n) {         /* read back from the flash */
            n = len - i > 512u ? 512u : len - i;
            if (ota_hook_read(OTA_AREA + 32u + i, b, n)) return -11;
            crc = crc16(b, n, crc);
        }
        if (crc != c) return -11;
    }
    if (stage_head(o, len)) return -12;
    ota_hook_show(4, 0);                              /* the host confirms: nothing is committed without it */
    for (i = 0; i < 4u; i++)
        if (!rd(o, 0xE0000000u, b, 8) && memeq(b, (const uint8_t *)"success", 8)) return 0;
    return -13;
}

XT static void unstage(void)
{
    for (uint32_t i = 0; i < OTA_AREA_LEN; i += 0x1000u) ota_hook_erase(OTA_AREA + i);
}

XT int ota_session(uint8_t *buf)
{
    struct ob *o = (struct ob *)buf;
    uint8_t *parm = o->parm;
    int rc;
    o->deadline = ota_hook_ms() + 120000u;           /* step 1 takes ~5 s; a stalled host gives up after 2 min */
    rc = stage(o);
    if (rc) {
        if (rc > OTA_E_FL_LEN || rc < -15) unstage();   /* (the board check refused: nothing was staged) */
        ota_hook_show(9, rc);
        return rc;
    }
    for (uint32_t i = 0; i < sizeof o->parm; i++) parm[i] = 0;    /* UPDATA_PARM (update_mode_api_v2) */
    wr16(parm + 2, 0x5A0Du); wr16(parm + 4, 0x5A01u); wr16(parm + 6, 0x5441u);
    for (uint32_t i = 0; i < sizeof OTA_ID - 1u; i++) parm[8 + i] = (uint8_t)OTA_ID[i];
    wr32(parm + 72, OTA_AREA);
    wr16(parm, crc16(parm + 2, 78, 0));
    if (ota_hook_prog(OTA_RES, parm, sizeof o->parm) || ota_hook_read(OTA_RES, o->back, sizeof o->back) ||
        !memeq(o->back, parm, sizeof o->parm)) {
        unstage();
        ota_hook_show(9, -14);
        return -14;
    }
    ota_hook_show(5, 0);
    ota_hook_commit(parm);
    return 0;
}
#endif
