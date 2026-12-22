# SMC-PAD Link

*English: M-VAVE SMC-PAD presets for Sloop 3 (FM-1 and SMK-37), plus a single web page that builds presets and bridges the pad to the synth over USB. The page is in Spanish.*

Usa el M-VAVE SMC-PAD, con su firmware de fábrica, como extensión de un FM-1 o un SMK-37.

> **Sin probar todavía en los aparatos.** El formato se ha comprobado contra el preset de fábrica de MidiSuite, y los canales, notas y controles contra el código MIDI de Sloop 3. Exporta tu preset antes de importar otro.

## Contenido

- `index.html`: genera presets (tónica, escala, sintetizador) y hace de puente USB. Ábrelo en Chrome o Edge.
- `presets/`: presets listos para importar en MidiSuite.

| Preset | Para |
|---|---|
| `smc-pad-sloop3.smc` | Sloop 3, en FM-1 o SMK-37 |
| `smc-pad-fm1-v16.smc` | FM-1, firmware oficial V16 |
| `smc-pad-fm1-v15.smc` | FM-1, firmware oficial V15 |
| `smc-pad-open.smc` | FM1 Open y SMK37 Open |
| `smc-pad-smk37-stock.smc` | SMK-37, firmware de fábrica (solo notas) |

## Conexión

- **FM-1:** cable de 3,5 mm del MIDI OUT del PAD al MIDI IN del FM-1 (el FM-1 usa TRS tipo A).
- **SMK-37:** los dos por USB al ordenador, con `index.html` abierto y **Conectar MIDI** pulsado. No tiene entrada MIDI por cable.

## Preset de Sloop 3

En MidiSuite: **Import** en un hueco libre (3 a 8), **Save**, y **Transpose a 0**.
En Sloop, en las páginas MIDI de GLO: **IN = TRACKS**, **FX CH = 15**, **DR MAP = GM** y, solo con el puente USB, **REMOTE = 14**.

SHIFT + pad 15 / 16 cambia de grupo:

| Grupo | Canal | Los pads tocan |
|---|---|---|
| Efectos B, Efectos A | 15 | los 27 efectos punch-in |
| Batería | 10 | los 16 sonidos del kit |
| Pistas 1 a 4 | 1 a 4 | cada sinte, en escala |
| Pista seleccionada | 16 | la pista elegida en Sloop |

- **Knob Bank 1** (canal 16): CC 74, 71, 73, 75, 72, 91, 93, 94.
- **Knob Bank 2:** nivel de las 5 pistas (CC 7), panorama (10), glide (5) y velocidad del LFO (76).
- **Botones**, solo con el puente: PLAY y STOP pulsan PLAY, REC pulsa REC, `<` y `>` cambian la octava.

## Formato `.smc`

3539 bytes: 5 botones × 23, 16 knobs × 6 (`tipo, velocidad, canal, CC, mín, máx`) y 128 pads × 26 (`tipo, canal, nota, mín, máx, R, G, B, LED, …`). Los canales empiezan en 0.

## Créditos

Formato del preset a partir de la documentación de [open-smc-pad](https://github.com/fedepaj/open-smc-pad) (fedepaj). Mapa MIDI de [SLOOP 3](https://github.com/isod89/sloop3-fm1) (isod89). Proyecto no oficial, sin relación con M-VAVE.
