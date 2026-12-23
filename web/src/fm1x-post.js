/* SPDX-License-Identifier: GPL-3.0-only
 * SLOOP 3 editor, FM-1 extended build: after the language files. The Portuguese file was written for the SMK-37 (kit page, pad colours,
 * keys); what it says about the SMK-37 is not true of an FM-1, so those words are dropped and fall back to English. */
for (const l of Object.keys(T)) for (const k of Object.keys(T[l])) if (typeof T[l][k] === 'string' && /SMK-?37/i.test(T[l][k])) delete T[l][k];
