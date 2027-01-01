/* SPDX-License-Identifier: GPL-3.0-only
 * Sloop3-Smk37 (3.5.10): the update from the running firmware (the web installer's "enter upgrade"), as the SMK-37's own
 * firmware and SLOOP Pro do it. The protocol and the staging come from SLOOP Pro's firmware/src/ota.c (Felucca: Copyright
 * (C) 2026 Leo Kuroshita (@kurogedelic), Hügelton Instruments, and M. Geisler; GPL-3.0); app/ota.c is that code cut down
 * (our own update loader only) and with its buffers in the project buffer (sbuf).
 * BOARD_SMK37 only. */
#pragma once
#include <stdint.h>

#define OTA_BUF_N 4096u                           /* the bytes of sbuf the update's buffers use; the flash bounce page is the 256 after (STORE_MAX = 12032) */

/* the host's handshake (a SysEx between F0 and F7, n bytes): answered with the package identity. scratch: 160 free bytes.
 * 1 = it was the handshake */
int ota_handshake(const uint8_t *between, uint32_t n, uint8_t *scratch);
/* F0 22 24 35 7F F7: M-UPGRADE's "enter upgrade" (sx: the whole message) */
int ota_is_upgrade(const uint8_t *sx, uint32_t n);
/* the update: pulls the package, checks it, stages the loader, writes the record and resets. Returns (a negative code,
 * shown on the screen) only when nothing was committed. buf: OTA_BUF_N bytes, 4-aligned */
int ota_session(uint8_t *buf);

/* provided by fw/main.c (RAM code: the flash window is off while the flash works) */
int ota_hook_send(const uint8_t *p, uint32_t n);                    /* one whole F0..F7 message to the host; 0 = sent */
int ota_hook_frame(uint8_t *rx, uint32_t cap, const uint8_t **p, uint32_t *n);   /* the next SysEx received, between F0 and F7; 1 = one */
uint32_t ota_hook_ms(void);
void ota_hook_idle(void);                                           /* watchdog, USB */
int ota_hook_erase(uint32_t off);                                   /* a 4 KB sector of the staging area; 0 = OK */
int ota_hook_prog(uint32_t off, const void *p, uint32_t n);         /* within the staging area or its record; 0 = OK */
int ota_hook_read(uint32_t off, void *p, uint32_t n);               /* dst word-aligned; 0 = OK */
void ota_hook_show(uint32_t step, int32_t code);                    /* step 1..5, or 9 with a code */
void ota_hook_commit(const uint8_t *parm);                          /* 112-byte record into RAM, reset: never returns */
