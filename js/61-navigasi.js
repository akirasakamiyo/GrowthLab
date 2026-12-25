/* Navigasi Dunia Pixel: bar bawah di HP, tombol tanya Labi pindah ke menu, tidak ada lagi tombol melayang yang menutupi isi. */
(() => {
  const $ = s => document.querySelector(s), body = document.body, HP = matchMedia("(max-width:760px)"), side = $("#sbn"), burger = $("#burger"), fab = $("#chatfab"); if (!side) return;
  const ik = k => (side.querySelector(`[data-sk="${k}"] .sbn-ic`) || {}).innerHTML || "";
  const nav = document.createElement("nav"); nav.className = "rb-bawah"; nav.setAttribute("aria-label", "Menu bawah");
  nav.innerHTML = [["home", "Beranda", "#/"], ["course", "Materi", "#/course"], ["latihan", "Latihan", "#/latihan"], ["progres", "Progres", "#/progres"]].map(([k, t, h]) => `<a href="${h}" data-bk="${k}">${ik(k)}<span>${t}</span></a>`).join("");
  body.append(nav); if (burger) nav.append(burger);
  /* tombol "Bingung? Tanya": di menu samping (laptop), di bar atas (HP) */
  const pindah = () => { HP.matches ? $("header.nav .wrap").append(fab) : side.querySelector(".sbn-me").before(fab) }; pindah(); HP.addEventListener("change", pindah);
  const tandai = () => { const s = location.hash.replace(/^#\/?/, "").split("/")[0] || "home", k = s === "lesson" || s === "e-learning" ? "course" : s; let ada = false; nav.querySelectorAll("a").forEach(a => { const on = a.dataset.bk === k; ada = ada || on; a.classList.toggle("cur", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current") }); burger && burger.classList.toggle("cur", !ada) };
  tandai(); addEventListener("hashchange", tandai);
  /* tema atau gerakan diganti di Pengaturan: peta digambar ulang dengan pilihan itu */
  new MutationObserver(() => window.GLPETA && body.dataset.view === "home" && GLPETA.ukur()).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
})();
