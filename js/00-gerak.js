/* ==================================================================
   SISTEM GERAK GROWTHLAB (2026-12-24): satu sumber untuk durasi, easing, gulir, kunci gulir, dan angka berjalan.
   Pasangannya css/35-gerak.css, yang memuat token yang sama untuk CSS (--g-...). Ubah nilai di sana, bukan per halaman;
   skrip membacanya lewat GLGERAK.ms("halaman") supaya CSS dan JS selalu sama.
   Mode (Pengaturan > Aksesibilitas > Gerakan, kunci "gerak" di js/00-pref.js):
     penuh      : semua gerak, termasuk hiasan (parallax, kartu miring, tombol magnetik, kemunculan saat digulir)
     seimbang   : bawaan. Transisi halaman, umpan balik, dan animasi belajar; hiasan berhenti sendiri
     dikurangi  : tanpa gerak; juga dipakai bila perangkat meminta prefers-reduced-motion
   ================================================================== */
window.GLGERAK = (() => {
  const H = document.documentElement, simpanan = {};
  const mode = () => GLP.reduced() ? "dikurangi" : GLP.get().gerak;
  const penuh = () => mode() === "penuh", diam = () => mode() === "dikurangi";
  /* nilai token dalam milidetik */
  const ms = n => { if (!(n in simpanan)) { const v = getComputedStyle(H).getPropertyValue("--g-" + n).trim(); simpanan[n] = v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000 || 0 } return simpanan[n] };
  const easing = n => getComputedStyle(H).getPropertyValue("--g-" + n + "-e").trim() || "ease";

  /* gulir bawaan browser. Lenis dilepas 2026-12-24: roda dan trackpad sudah memakai gulir bawaan, dan Lenis hanya menambah
     satu perulangan per frame serta mengunci gulir 650 ms setiap pindah halaman */
  let terkunci = false;
  const gulir = (y, o = {}) => {
    if (y instanceof Element) y = y.getBoundingClientRect().top + scrollY + (o.offset || 0);
    scrollTo({ top: Math.max(0, y), left: 0, behavior: o.segera || diam() ? "instant" : "smooth" });
  };
  const kunci = v => { terkunci = !!v; H.classList.toggle("gl-kunci", terkunci) };

  /* angka naik dari a ke b; bila gerakan dikurangi langsung ke nilai akhir */
  const angka = (el, a, b, fmt = String, lama = ms("hadiah")) => {
    const id = el._ang = (el._ang || 0) + 1;
    if (diam() || a === b || document.hidden) { el.textContent = fmt(b); return }
    const t0 = performance.now();
    (function f(t) { if (el._ang !== id) return; const k = Math.min(1, Math.max(0, (t - t0) / lama)); el.textContent = fmt(Math.round(a + (b - a) * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(f) })(t0);
  };
  /* kemunculan isi: di mode seimbang hanya yang terlihat saat halaman dibuka; sisanya langsung tampil, jadi membaca sambil menggulir tetap tenang */
  const perluMuncul = el => { if (diam()) return false; if (penuh()) return true; const r = el.getBoundingClientRect(); return !r.width || r.top < innerHeight };
  return { mode, penuh, diam, ms, easing, gulir, kunci, terkunci: () => terkunci, angka, perluMuncul };
})();
