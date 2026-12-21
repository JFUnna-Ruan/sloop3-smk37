"""SVG drawing of the M-VAVE SMK-37 panel (Pro and Elite look the same from above) with LEGO-instruction style
numbered markers. Layout from the kit's panel drawing (genkigenki/fm1-to-smk37): wheels and screen on the left,
a block of 6 buttons under the screen, 8 knobs with the 16 pads under them, 4 faders and 12 buttons on the right,
37 keys below (the middle 27, F3-G5, are the FM-1's keys; the 5 outer keys at each end are the SMK-37's own).

Coordinates: viewBox 0 0 1600 640.
Control ids:
  knobs K1..K8 (also MASTER SELECT ALGORITHM PRESETS KNOB1..KNOB4 = K1..K8), faders F1..F4, wheels PITCH MOD,
  pads P1..P16 (reading order, top row 1-8), buttons FX SEL ENV LFO EDIT GLO HOME SAVE ARP SEQ PLAY REC OCT- OCT+
  KNOBBANK FADERBANK PREV NEXT, white keys W1..W16 (F3..G5), black keys B1..B11 (F#3..F#5),
  outer keys C3 C#3 D3 D#3 E3 G#5 A5 A#5 B5 C6, SCREEN.
"""

ACT = {
    'tap':  ('#FF3D6E', 'TAP'),
    'press': ('#FF3D6E', 'PRESS'),
    'hold': ('#7A3CF5', 'HOLD'),
    'turn': ('#0FA3E6', 'TURN'),
    'look': ('#12B76A', 'LOOK'),
    'slide': ('#0FA3E6', 'SLIDE'),
}

INK = '#1f2126'
DARK = '#2e3036'
BODY = '#eef0f3'
BED = '#d6d9df'
OUTER = '#fff1dc'      # the SMK-37's own keys, tinted
MID = '#ffffff'

KX0, KDX = 480, 92     # first knob / pad column and the step
KNOB_NAMES = ['MASTER', 'SELECT', 'ALGORITHM', 'PRESETS', 'KNOB1', 'KNOB2', 'KNOB3', 'KNOB4']
KNOBS = {f'K{i + 1}': (KX0 + i * KDX, 78) for i in range(8)}
ALIAS = {n: f'K{i + 1}' for i, n in enumerate(KNOB_NAMES)}
ALIAS.update({'KNOB 1': 'K5', 'KNOB 2': 'K6', 'KNOB 3': 'K7', 'KNOB 4': 'K8', 'PITCH': 'PITCH', 'MOD': 'MOD'})
KNOB_LABEL = {'K1': 'K1 MASTER', 'K2': 'K2 SELECT', 'K3': 'K3 ALGOR.', 'K4': 'K4 PRESETS',
              'K5': 'K5 KNOB 1', 'K6': 'K6 KNOB 2', 'K7': 'K7 KNOB 3', 'K8': 'K8 KNOB 4'}
FADERS = {f'F{i + 1}': (1262 + i * 82, 118) for i in range(4)}      # slot centre
PADS = {f'P{i + 1}': (KX0 + (i % 8) * KDX, 168 + (i // 8) * 66) for i in range(16)}
WHEELS = {'PITCH': (84, 130), 'MOD': (168, 130)}
# buttons: block under the screen (3 rows x 2) and the right-hand block (2 rows x 6)
BUTTONS = {'KNOBBANK': (262, 262), 'FADERBANK': (344, 262), 'PREV': (262, 300), 'NEXT': (344, 300),
           'OCT-': (262, 338), 'OCT+': (344, 338)}
R1 = ['ARP', 'LFO', 'SEL', 'ENV', 'GLO', 'SAVE']
R2 = ['HOME', 'EDIT', 'FX', 'SEQ', 'PLAY', 'REC']
for i, n in enumerate(R1): BUTTONS[n] = (1256 + i * 58, 282)
for i, n in enumerate(R2): BUTTONS[n] = (1256 + i * 58, 326)
BTN_TEXT = {'KNOBBANK': 'KNOB BANK', 'FADERBANK': 'FADER BANK', 'PREV': '<', 'NEXT': '>'}

WHITES = ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6']
WX0, WDX = 70, 69.5
WHITE_X = [WX0 + i * WDX for i in range(22)]
BLACK_LEFT = {'C#3': 0, 'D#3': 1, 'F#3': 3, 'G#3': 4, 'A#3': 5, 'C#4': 7, 'D#4': 8, 'F#4': 10, 'G#4': 11, 'A#4': 12,
              'C#5': 14, 'D#5': 15, 'F#5': 17, 'G#5': 18, 'A#5': 19}
BLACK_X = {n: (WHITE_X[i] + WHITE_X[i + 1]) / 2 for n, i in BLACK_LEFT.items()}
BLACK_NAMES = ['F#3', 'G#3', 'A#3', 'C#4', 'D#4', 'F#4', 'G#4', 'A#4', 'C#5', 'D#5', 'F#5']   # B1..B11
MID_W = list(range(3, 19))                                                                    # W1..W16 = white index 3..18
KY0, KH, BH = 392, 224, 140       # key top, white height, black height
WIDTH_W, WIDTH_B = 62, 38


def norm(c):
    c = str(c).replace(' ', '') if str(c)[:4] != 'KNOB' or ' ' not in str(c) else str(c)
    c = ALIAS.get(c, ALIAS.get(c.replace(' ', ''), c))
    if len(c) > 1 and c[0] == 'B' and c[1:].isdigit(): return BLACK_NAMES[int(c[1:]) - 1]
    return c


def pos(c):
    c = norm(c)
    if c in KNOBS: return KNOBS[c]
    if c in FADERS: return FADERS[c]
    if c in PADS: return PADS[c]
    if c in WHEELS: return WHEELS[c]
    if c in BUTTONS: return BUTTONS[c]
    if c.startswith('W') and c[1:].isdigit(): return (WHITE_X[MID_W[int(c[1:]) - 1]], KY0 + KH - 50)
    if c in WHITES: return (WHITE_X[WHITES.index(c)], KY0 + KH - 50)
    if c in BLACK_X: return (BLACK_X[c], KY0 + BH - 50)
    if c == 'SCREEN': return (315, 130)
    raise KeyError(c)


def badge_default(c):
    c = norm(c); x, y = pos(c)
    if c in KNOBS: return (x, 22)
    if c in FADERS: return (x, 34)
    if c in WHEELS: return (x, y - 90)
    if c in PADS: return (x, y)
    if c in ('KNOBBANK', 'FADERBANK', 'PREV', 'NEXT', 'OCT-', 'OCT+'): return (x + (-62 if x < 300 else 62), y)
    if c in BUTTONS: return (x, y - 36 if y < 300 else y + 38)
    if c == 'SCREEN': return (315, 40)
    if c in BLACK_X: return (x, KY0 - 24)
    return (x, KY0 + KH + 30)


def _pill(x, y, w, h, fill, stroke=None, sw=0, rx=None):
    rx = h / 2 if rx is None else rx
    s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
    return f'<rect x="{x - w/2:.1f}" y="{y - h/2:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{fill}"{s}/>'


def smk(marks=(), lit=None, screen=None, view='full', key_numbers=False, callouts=(), width='100%', dim=False,
        black_labels=None, white_labels=None, key_text=None, show_tags=False, labels=None, pad_numbers=False,
        pad_text=None, outer_tint=True, show_labels=True):
    labels = labels or {}
    lit = {norm(k): v for k, v in (lit or {}).items()}
    key_text = {norm(k): v for k, v in (key_text or {}).items()}
    pad_text = {norm(k): v for k, v in (pad_text or {}).items()}
    black_labels = {norm(k): v for k, v in black_labels.items()} if black_labels else None
    white_labels = {norm(k): v for k, v in white_labels.items()} if white_labels else None
    marks = [(m[0], norm(m[1])) + tuple(m[2:]) for m in marks]
    callouts = [(norm(c[0]),) + tuple(c[1:]) for c in callouts]
    marked = {m[1]: m for m in marks}
    views = {'full': (0, 0, 1600, 700), 'top': (0, 0, 1600, 372), 'keys': (20, 360, 1560, 340),
             'keysonly': (30, 380, 1540, 250), 'cover': (0, 0, 1600, 660), 'labels': (-330, -10, 2260, 720),
             'pads': (440, 0, 760, 270), 'ctrl': (0, 0, 1600, 372)}
    vx, vy, vw, vh = views[view]
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx} {vy} {vw} {vh}" width="{width}" font-family="Space Mono, monospace">']
    o.append('<defs><filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity="0.18"/></filter></defs>')
    o.append(f'<rect x="12" y="8" width="1576" height="634" rx="34" fill="{BODY}" stroke="{INK}" stroke-width="3.5" filter="url(#sh)"/>')
    o.append(f'<rect x="40" y="374" width="1520" height="256" rx="10" fill="{BED}" stroke="{INK}" stroke-width="1.5"/>')
    o.append(f'<rect x="1222" y="252" width="346" height="102" rx="12" fill="{BED}" stroke="{INK}" stroke-width="1.5"/>')
    o.append(f'<rect x="222" y="244" width="162" height="124" rx="12" fill="{BED}" stroke="{INK}" stroke-width="1.5"/>')
    for ctrl, text, (lx, ly), anchor in callouts:
        x, y = pos(ctrl)
        o.append(f'<line x1="{x}" y1="{y}" x2="{lx}" y2="{ly}" stroke="{INK}" stroke-width="2"/>')

    def ring(ctrl, shape, x, y, w, h):
        if ctrl not in marked: return ''
        col = ACT[marked[ctrl][2]][0]
        if shape == 'c': return f'<circle cx="{x}" cy="{y}" r="{w}" fill="{col}" fill-opacity="0.22" stroke="{col}" stroke-width="5"/>'
        return _pill(x, y, w, h, col + '38', col, 5, rx=12)

    # wheels
    for n, (x, y) in WHEELS.items():
        o.append(ring(n, 'r', x, y, 80, 160))
        o.append(_pill(x, y, 56, 140, DARK, INK, 1.5, rx=12))
        for k in range(-2, 3): o.append(f'<line x1="{x - 20}" y1="{y + k * 24}" x2="{x + 20}" y2="{y + k * 24}" stroke="#8a8f99" stroke-width="2"/>')
        if show_labels: o.append(f'<text x="{x}" y="{y + 96}" text-anchor="middle" font-size="16" fill="{INK}" font-weight="700">{n}</text>')
    # screen
    sx, sy, sw_, sh_ = 240, 46, 150, 150
    o.append(ring('SCREEN', 'r', sx + sw_ / 2, sy + sh_ / 2, sw_ + 20, sh_ + 20))
    o.append(f'<rect x="{sx}" y="{sy}" width="{sw_}" height="{sh_}" rx="14" fill="#15161a" stroke="{INK}" stroke-width="2"/>')
    o.append(f'<rect x="{sx + 12}" y="{sy + 14}" width="{sw_ - 24}" height="{sh_ - 28}" rx="4" fill="#050506"/>')
    o.append(f'<text x="{sx + sw_ / 2}" y="{sy + sh_ / 2 + 7}" text-anchor="middle" font-size="{20 if not screen else 17}" fill="{"#7CF2A9" if screen else "#3a3d44"}" font-weight="700">{screen or "SLOOP 3"}</text>')
    # knobs
    for k, (x, y) in KNOBS.items():
        if show_labels: o.append(f'<text x="{x}" y="{y - 38}" text-anchor="middle" font-size="12.5" fill="{INK}">{KNOB_LABEL[k]}</text>')
        o.append(ring(k, 'c', x, y, 32, 0))
        o.append(f'<circle cx="{x}" cy="{y}" r="22" fill="{DARK}" stroke="{INK}" stroke-width="1.5"/>')
        o.append(f'<circle cx="{x}" cy="{y}" r="15" fill="#3b3e45"/>')
        o.append(f'<line x1="{x}" y1="{y}" x2="{x - 9}" y2="{y + 14}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
    # pads
    for p, (x, y) in PADS.items():
        i = int(p[1:])
        o.append(ring(p, 'r', x, y, 92, 70))
        fill = lit.get(p, DARK)
        o.append(_pill(x, y, 76, 54, fill, INK, 1.5, rx=9))
        t = pad_text.get(p, str(i) if pad_numbers else None)
        if t is not None: o.append(f'<text x="{x}" y="{y + 7}" text-anchor="middle" font-size="19" font-weight="700" fill="#fff" font-family="Fredoka, sans-serif">{t}</text>')
    # faders
    for f, (x, y) in FADERS.items():
        o.append(ring(f, 'r', x, y, 56, 170))
        o.append(_pill(x, y, 10, 130, '#15161a', INK, 1, rx=5))
        o.append(_pill(x, y + 22 if f in lit else y + 12, 38, 22, lit.get(f, DARK), INK, 1.5, rx=5))
        if show_labels: o.append(f'<text x="{x}" y="{y + 92}" text-anchor="middle" font-size="14" fill="{INK}" font-weight="700">{f}</text>')
    # buttons
    for b, (x, y) in BUTTONS.items():
        big = b in BTN_TEXT or b.startswith('OCT')
        w, h = (74, 30) if big else (50, 34)
        o.append(ring(b, 'r', x, y, w + 14, h + 14))
        fill = lit.get(b, DARK)
        o.append(_pill(x, y, w, h, fill, INK, 1.5, rx=8))
        txt = BTN_TEXT.get(b, b.replace('-', '−')).replace('<', '&lt;').replace('>', '&gt;')
        if b == 'PLAY':
            o.append(f'<text x="{x}" y="{y - 2}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">PLAY</text>')
            o.append(f'<line x1="{x - 13}" y1="{y + 1.5}" x2="{x + 13}" y2="{y + 1.5}" stroke="#fff" stroke-width="1"/>')
            o.append(f'<text x="{x}" y="{y + 12}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">STOP</text>')
        else:
            fs = 11 if len(txt) > 4 else 12.5
            if b in ('KNOBBANK', 'FADERBANK'):
                a, c2 = txt.split(' ')  # noqa
                o.append(f'<text x="{x}" y="{y - 1}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">{a}</text>')
                o.append(f'<text x="{x}" y="{y + 11}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">{c2}</text>')
            else:
                o.append(f'<text x="{x}" y="{y + 4.5}" text-anchor="middle" font-size="{fs}" font-weight="700" fill="#fff">{txt}</text>')
    # white keys
    for i, wn in enumerate(WHITES):
        x = WHITE_X[i]
        mid = i in MID_W
        c = f'W{MID_W.index(i) + 1}' if mid else wn
        o.append(ring(c, 'r', x, KY0 + KH / 2, WIDTH_W + 10, KH + 12))
        base = (MID if (mid or not outer_tint) else OUTER)
        fill = lit.get(c, lit.get(wn, base))
        o.append(f'<rect x="{x - WIDTH_W / 2:.1f}" y="{KY0}" width="{WIDTH_W}" height="{KH}" rx="8" fill="{fill}" stroke="{INK}" stroke-width="1.6"/>')
        t = key_text.get(c, str(MID_W.index(i) + 1) if (key_numbers and mid) else None)
        if t is not None:
            o.append(f'<text x="{x:.1f}" y="{KY0 + KH - 16}" text-anchor="middle" font-size="{22 if len(str(t)) < 3 else 15}" font-weight="700" fill="{INK}" font-family="Fredoka, sans-serif">{t}</text>')
        if white_labels and c in white_labels:
            o.append(f'<text x="{x:.1f}" y="{KY0 + KH + 22}" text-anchor="middle" font-size="12" fill="{INK}" font-weight="700">{white_labels[c]}</text>')
    # black keys
    for n, x in BLACK_X.items():
        bi = BLACK_NAMES.index(n) + 1 if n in BLACK_NAMES else None
        c = f'B{bi}' if bi else n
        o.append(ring(norm(c), 'r', x, KY0 + BH / 2, WIDTH_B + 14, BH + 12))
        fill = lit.get(norm(c), lit.get(n, DARK))
        o.append(f'<rect x="{x - WIDTH_B / 2:.1f}" y="{KY0}" width="{WIDTH_B}" height="{BH}" rx="6" fill="{fill}" stroke="{INK}" stroke-width="1.5"/>')
        t = key_text.get(n)
        if t is not None:
            o.append(f'<text x="{x:.1f}" y="{KY0 + BH - 16}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="Fredoka, sans-serif">{t}</text>')
        if black_labels and n in black_labels:
            o.append(f'<text x="{x:.1f}" y="{KY0 - 8}" text-anchor="middle" font-size="12" fill="{INK}" font-weight="700">{black_labels[n]}</text>')
    if dim: o.append(f'<rect x="12" y="8" width="1576" height="634" rx="34" fill="#fff" fill-opacity="0.35"/>')
    for ctrl, text, (lx, ly), anchor in callouts:
        o.append(f'<circle cx="{lx}" cy="{ly}" r="5" fill="{INK}"/>')
        tx = lx + (12 if anchor == 'start' else -12 if anchor == 'end' else 0)
        ty = ly + 9 if anchor != 'middle' else ly - 12
        o.append(f'<text x="{tx}" y="{ty}" text-anchor="{anchor}" font-size="46" font-weight="600" fill="{INK}" font-family="Fredoka, sans-serif">{text}</text>')
    for m in marks:
        n, ctrl, act = m[0], m[1], m[2]
        bx, by = m[3] if len(m) > 3 else badge_default(ctrl)
        col, lab = ACT[act][0], labels.get(act, ACT[act][1])
        x, y = pos(ctrl)
        if (abs(bx - x) + abs(by - y)) > 46:
            o.append(f'<line x1="{x}" y1="{y}" x2="{bx}" y2="{by}" stroke="{col}" stroke-width="3.5"/>')
        o.append(f'<circle cx="{bx}" cy="{by}" r="20" fill="{col}" stroke="#fff" stroke-width="3.5"/>')
        o.append(f'<text x="{bx}" y="{by + 8}" text-anchor="middle" font-size="23" font-weight="700" fill="#fff" font-family="Fredoka, sans-serif">{n}</text>')
        if show_tags:
            tw = len(lab) * 9 + 14
            right = bx < 1500
            tx = bx + 23 + tw / 2 if right else bx - 23 - tw / 2
            o.append(_pill(tx, by, tw, 22, '#fff', col, 2.2))
            o.append(f'<text x="{tx}" y="{by + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="{col}" font-family="Fredoka, sans-serif">{lab}</text>')
    o.append('</svg>')
    return ''.join(o)
