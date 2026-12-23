#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""The Sloop3-Smk37 installer page: one HTML file with both packages (Pro and Elite) inside.
  mkpage_smk37.py PRO.fwsc ELITE.fwsc OUT.html --sloop-pro DIR
DIR is a checkout of isod89/sloop-pro: its web/fm1pkg.js and web/fm1ota.js (the update protocol; GPL-3.0, Felucca / SLOOP Pro)
are inlined. The page picks the package by the keyboard's name; both are checked by SHA-256 in the browser before use."""
import argparse, base64, hashlib, json, re, sys
from pathlib import Path

def strip_module(src):
    src = re.sub(r"^export\s+", "", src, flags=re.M)
    return re.sub(r"^import .*?;\n", "", src, flags=re.M)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pro"); ap.add_argument("elite"); ap.add_argument("out")
    ap.add_argument("--sloop-pro", required=True)
    ap.add_argument("--app-pro"); ap.add_argument("--app-elite")   # the app-area .bin of each model (offered as a download on the page)
    ap.add_argument("--version", default="3.4.4-SMK37")
    ap.add_argument("--hero", help="a photo of the SMK-37 Elite (jpg, png or webp) for the top of the page; none: no picture")
    a = ap.parse_args()
    web = Path(a.sloop_pro) / "web"
    lib = strip_module((web / "fm1pkg.js").read_text(encoding="utf-8")) + "\n" + strip_module((web / "fm1ota.js").read_text(encoding="utf-8"))
    pkgs = []
    for path, product, app in ((a.pro, "SMK-37 Pro_900", a.app_pro), (a.elite, "SMK-37 Elite_900", a.app_elite)):
        raw = Path(path).read_bytes()
        d = {"product": product, "b64": base64.b64encode(raw).decode(), "sha256": hashlib.sha256(raw).hexdigest()}
        if app:
            ab = Path(app).read_bytes(); d["app"] = base64.b64encode(ab).decode(); d["appsha"] = hashlib.sha256(ab).hexdigest()
        pkgs.append(d)
    tmpl = (Path(__file__).resolve().parent.parent / "web" / "installer-smk37.tmpl.html").read_text(encoding="utf-8")
    for mark in ("/*LIB*/", "/*META*/"):
        if tmpl.count(mark) != 1:
            sys.exit(f"{mark} must occur once in the template")
    html = tmpl.replace("/*LIB*/", lib).replace("/*META*/", json.dumps({"version": a.version, "pkgs": pkgs}))
    hero = ""
    if a.hero:
        h = Path(a.hero); mime = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}[h.suffix.lower()]
        hero = f'<img class="hero" alt="Sloop3-Smk37 (illustration)" src="data:{mime};base64,{base64.b64encode(h.read_bytes()).decode()}">'
    html = html.replace("<!--HERO-->", hero)
    Path(a.out).write_text(html, encoding="utf-8")
    print(f"{a.out}: {len(html)} bytes, packages {', '.join(p['product'] for p in pkgs)}")

main()
