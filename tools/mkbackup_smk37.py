#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Sloop3-Smk37-backup.html: the first half of the kit's docs/02 method A, from the installer page. It runs the keyboard's
check of the package (nothing is written), waits for our update loader and sends it the UBOOT soft key (F0 22 24 35 7D F7):
the keyboard then shows up as the USB disk "WL82 UBOOT", where jl-uboot-tool reads the flash. It never starts the write.
  mkbackup_smk37.py Sloop3-Smk37-installer.html OUT.html"""
import re, sys
src = open(sys.argv[1], encoding="utf-8").read()

def sub1(pat, rep, s, flags=0):
    s2, n = re.subn(pat, lambda m: rep, s, count=1, flags=flags)
    if n != 1: sys.exit("pattern not found: " + pat)
    return s2

src = src.replace("<title>Sloop3-Smk37</title>", "<title>Sloop3-Smk37: backup preparation</title>", 1)
src = sub1(r'    h1: "[^"\n]*",', '    h1: "Sloop3-Smk37: prepare the flash backup",', src)
src = sub1(r'    install: "[^"\n]*",', '    install: "Prepare the backup (writes nothing)",', src)
src = sub1(r'    risk: "[^"\n]*",', '    risk: "I understand: this step writes nothing to the flash, it leaves the keyboard waiting as the USB disk WL82 UBOOT. I will read the flash twice with jl-uboot-tool before I install anything.",', src)
# the Spanish ones come second
i = src.index("    h1: ", src.index('    h1: "Sloop3-Smk37: prepare') + 10)
src = src[:i] + sub1(r'    h1: "[^"\n]*",', '    h1: "Sloop3-Smk37: preparar la copia de seguridad",', src[i:])
i = src.index("    install: ", src.index("Prepare the backup") + 10)
src = src[:i] + sub1(r'    install: "[^"\n]*",', '    install: "Preparar la copia (no escribe nada)",', src[i:])
i = src.index("    risk: ", src.index("I understand: this step") + 10)
src = src[:i] + sub1(r'    risk: "[^"\n]*",', '    risk: "Entiendo: este paso no escribe nada en la flash, deja el teclado esperando como disco USB WL82 UBOOT. Leeré la flash dos veces con jl-uboot-tool antes de instalar nada.",', src[i:])
# the click handler: the check step, the loader, the UBOOT key; never the write
a = src.index('$("go").addEventListener("click"')
b = src.index("</script>", a)
handler = r'''$("go").addEventListener("click", async () => {
  if (writing) return;
  if (!$("risk").checked) { sayK("needRisk", "", "bad"); return; }
  lockAll(true);
  $("bar").value = 0;
  let midi;
  try { midi = await session.open(); }
  catch (e) { sayK("denied", "", "bad"); log(String(e && e.message || e)); await session.release(); lockAll(false); return; }
  try {
    const up = new Updater(midi, log, { session });
    const dev = (await up.find(null)) || (await up.find((id) => /^ota-/i.test(id.model), true));
    if (!dev) throw pfail("notfound", up.seen());
    const already = /^ota-/i.test(dev.id.model);
    const c = choose(dev.id.text);
    const image = images.get(c.product);
    $("device").textContent = t("device") + dev.id.text + t("pkgFor") + c.product;
    let ota = null;
    if (already) {
      if (!(OUR_LOADER(dev.id) && sameKeyboard(dev.id.model.replace(/^ota-/i, ""), c.product.split("_")[0]))) { dev.link.close(); throw pfail("foreign", dev.id.text); }
      ota = dev;
    } else {
      if (OTHER_SMK(dev.id)) { dev.link.close(); throw pfail("other"); }
      const refusal = boardRefusal(dev.id.model, image, false);
      if (refusal) { dev.link.close(); throw refusal; }
      if (OLD_STOCK(dev.id)) { dev.link.close(); throw pfail("oldstock", dev.id.text); }
      const [mdl] = c.product.split("_");
      if (dev.id.model !== mdl && !(c.anyModel && sameKeyboard(dev.id.model, mdl))) { dev.link.close(); throw pfail("model", `${dev.id.text} / ${c.product}`); }
      total = 74 + Math.ceil(image.length / 512);
      step("start", dev.id.text);
      dev.link.send(UPGRADE);
      await sleep(up.t.settle);
      const s1 = await up.serve(dev.link, image, 0xE0000000, up.t.step1Idle, (n) => step("verify", n), { totalMs: up.t.step1Total });
      if (s1.finished) { await sleep(40); dev.link.closeNow(); } else if (s1.lost) dev.link.detach(); else dev.link.close();
      log(`check: ${s1.served} requests, finished=${s1.finished}`);
      if (s1.timeout) throw pfail("timeout");
      const jumped = !s1.finished && s1.lost && s1.served === 0;
      if (!s1.finished && !jumped) throw pfail("stopped");
      step("loader");
      const waited = await up.restart(dev.link);
      ota = await up.waitFor(IS_OTA, jumped ? up.t.jumped : up.t.loader, (s) => step("wait", s + Math.round(waited / 1000)), 10000);
      if (!ota) throw pfail("noloader");
      if (!(OUR_LOADER(ota.id) && sameKeyboard(ota.id.model.replace(/^ota-/i, ""), dev.id.model))) { ota.link.close(); throw pfail("foreign", ota.id.text); }
    }
    log(`loader ${ota.id.text}: sending the UBOOT key`);
    ota.link.send([0xF0, 0x22, 0x24, 0x35, 0x7D, 0xF7]);
    await sleep(300);
    ota.link.closeNow();
    $("bar").value = 100;
    setStatus(lang === "es"
      ? "Hecho: no se ha escrito nada. El teclado debe reaparecer como disco USB WL82 UBOOT. Cierra esta pestaña y sigue con jl-uboot-tool."
      : "Done: nothing was written. The keyboard should show up as the USB disk WL82 UBOOT. Close this tab and go on with jl-uboot-tool.", "good");
  } catch (e) { failed(e); }
  await session.release();
  lockAll(false);
});
'''
src = src[:a] + handler + src[b:]
open(sys.argv[2], "w", encoding="utf-8").write(src)
print("wrote", sys.argv[2], len(src), "bytes")
