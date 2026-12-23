/* Transisi antarhalaman (2026-12-24): isi halaman lama memudar, isi halaman baru masuk sambil naik sedikit.
   Hanya isi (<main>) yang berubah; sidebar, bar atas, dan tombol melayang tetap di tempat.
   Menggantikan gelombang pixel satu layar dan sepuluh varian tirai acak (1,3 detik per pindah halaman).
   Dipanggil dari handler hashchange di js/09-app.js lewat GLTR.go(rute). Gerakan dikurangi: handler langsung merender. */
window.GLTR = (() => {
  const sr = document.createElement("div");
  sr.className = "gl-siar"; sr.setAttribute("role", "status"); sr.setAttribute("aria-live", "polite");
  const tampak = () => document.querySelector("[data-v]:not([hidden])");
  let kerja = null, masuk = null;   /* kerja = halaman lama sedang memudar; masuk = animasi halaman baru */

  /* fokus dipindah ke judul halaman baru dan namanya diumumkan ke pembaca layar */
  const umumkan = () => {
    const h = [...document.querySelectorAll("[data-v]:not([hidden]) h1")].find(x => x.offsetParent), a = document.activeElement;
    if (h && (!a || a === document.body || !a.offsetParent)) { if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }) }
    if (!sr.isConnected) document.body.append(sr);
    sr.textContent = "Halaman " + document.title.replace(/ · GrowthLab$/, "");
  };
  const ganti = () => {
    const k = kerja; if (!k) return; kerja = null; clearTimeout(k.pengaman);
    try { k.fn() } catch (e) { console.error(e) }
    k.anim && k.anim.cancel();
    const v = tampak();
    if (v && v.animate && !document.hidden) {
      const m = masuk = v.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: GLGERAK.ms("halaman"), easing: GLGERAK.easing("masuk") });
      m.onfinish = m.oncancel = () => { if (masuk === m) masuk = null };
    }
    umumkan();
  };
  const go = fn => {
    if (kerja) { kerja.fn = fn; return }            /* pindah lagi sebelum halaman lama hilang: cukup ganti tujuannya */
    if (masuk) masuk.cancel();
    const v = tampak(), lama = GLGERAK.ms("keluar");
    kerja = { fn };
    if (!v || !v.animate || document.hidden) { ganti(); return }
    kerja.anim = v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: lama, easing: GLGERAK.easing("keluar"), fill: "forwards" });
    kerja.anim.onfinish = ganti;
    kerja.pengaman = setTimeout(ganti, lama + 150);   /* bila tab disembunyikan di tengah animasi */
  };
  return { go, umumkan, aktif: () => !!(kerja || masuk) };
})();
