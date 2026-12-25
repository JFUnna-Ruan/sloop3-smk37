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
})();
