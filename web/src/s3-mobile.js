/* phone layout: the menu button of the top bar (the extra buttons are shown or hidden with it) */
(function () {
  const top = document.getElementById("top"), con = document.getElementById("con");
  if (!top || !con) return;
  const b = document.createElement("button"); b.className = "btn sm"; b.id = "b_menu"; b.textContent = "☰"; b.setAttribute("aria-label", "menu");
  con.after(b);
  const mq = window.matchMedia("(max-width:700px),(max-height:520px)");
  const sync = () => { if (mq.matches) top.classList.add("coll"); else top.classList.remove("coll"); };
  b.onclick = () => top.classList.toggle("coll");
  if (mq.addEventListener) mq.addEventListener("change", sync); sync();

  /* tracker: one track at a time on a phone */
  let col = 0;
  const phone = () => window.matchMedia("(max-width:700px)").matches;
  const applyTrk = () => {
    const t = document.querySelector("#tab_tracker .trk"); if (!t) return;
    if (!phone()) { t.removeAttribute("data-c"); return; }
    const n = t.querySelectorAll(".trh .trt").length || 1; if (col >= n) col = 0;
    t.setAttribute("data-c", col);
  };
  document.addEventListener("click", e => {
    const h = e.target.closest && e.target.closest(".trk .trh .trt"); if (!h || !phone()) return;
    const n = h.parentElement.querySelectorAll(".trt").length || 1; col = (col + 1) % n; applyTrk();
  });
  const tt = document.getElementById("tab_tracker");
  if (tt) new MutationObserver(applyTrk).observe(tt, { childList: true, subtree: true });
  /* wide things inside a card scroll on their own, so the card keeps its frame */
  let busy = 0;
  const fitWide = () => {
    if (busy || !window.matchMedia("(max-width:1100px)").matches) return; busy = 1;
    setTimeout(() => { busy = 0; document.querySelectorAll(".card > *").forEach(x => { if (x.scrollWidth > x.clientWidth + 2 && !x.classList.contains("trk")) x.classList.add("s3sc"); }); }, 250);
  };
  const mn = document.getElementById("main");
  if (mn) new MutationObserver(fitWide).observe(mn, { childList: true, subtree: true });
  addEventListener("resize", fitWide);
})();
