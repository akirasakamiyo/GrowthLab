/* ==================================================================
   KABAR DAN PEMULIHAN (2026-12-24): satu tempat untuk pemberitahuan, dialog, dan keadaan gagal.
   - GLKABAR.bar(id, {teks, aksi:[label, fn|href], tutup}) : pita kabar di atas halaman (offline, versi baru, penyimpanan)
   - GLKABAR.dialog({judul, isi, tombol:[[label, kelas, fn]]}) : dialog bawaan browser (fokus terkunci dan Esc ditangani browser)
   - GLKABAR.gagal({judul, sebab, langkah}) : isi halaman saat sebuah bagian gagal ditampilkan
   Kegagalan mengunduh berkas skrip ditangani lebih awal, di <head> index.html.
   ================================================================== */
window.GLKABAR = (() => {
  const wadah = document.createElement("div"); wadah.className = "kb"; wadah.setAttribute("role", "status"); wadah.setAttribute("aria-live", "polite"); document.body.append(wadah);
  let luar = null; document.addEventListener("focusin", e => { if (!wadah.contains(e.target)) luar = e.target });   /* tempat fokus kembali sesudah kabar ditutup */
  const tutup = id => { const e = wadah.querySelector(`[data-kb="${id}"]`); e && e.remove() };
  function bar(id, { teks, aksi, bisaTutup = true, ms = 0 }) {
    tutup(id); const e = document.createElement("div"); e.className = "kb-i"; e.dataset.kb = id;
    const p = document.createElement("p"); p.textContent = teks; e.append(p);
    if (aksi) { const [t, f] = aksi, b = document.createElement(typeof f === "string" ? "a" : "button"); b.className = "kb-a"; b.textContent = t; if (typeof f === "string") { b.href = f; b.onclick = () => tutup(id) } else { b.type = "button"; b.onclick = f } e.append(b) }
    if (bisaTutup) { const x = document.createElement("button"); x.type = "button"; x.className = "kb-x"; x.setAttribute("aria-label", "Tutup kabar"); x.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>'; x.onclick = () => { tutup(id); const k = luar && luar.isConnected && luar.offsetParent ? luar : [...document.querySelectorAll("[data-v]:not([hidden]) h1")].find(h => h.offsetParent); if (k) { if (k.tagName === "H1") k.tabIndex = -1; k.focus({ preventScroll: true }) } }; e.append(x) }
    wadah.append(e); if (ms) setTimeout(() => e.remove(), ms);
  }

  function dialog({ judul, isi, tombol }) {
    const d = document.createElement("dialog"), asal = document.activeElement; d.className = "gst-mbox kb-d"; d.setAttribute("aria-labelledby", "kb-dj");
    d.innerHTML = `<h2 id="kb-dj">${judul}</h2><div>${isi}</div><p class="kb-e" role="alert"></p><div class="gst-act"></div>`;
    const salah = t => { d.querySelector(".kb-e").textContent = t };
    tombol.forEach(([t, k, f]) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn " + k; b.textContent = t; b.onclick = () => { if (!f || f(d, b, salah) !== false) d.close() }; d.lastChild.append(b) });
    d.addEventListener("close", () => { d.remove(); GLGERAK.kunci(false); const a = asal && (asal.isConnected ? asal : asal.dataset.cd && document.querySelector(`#cd-isi [data-cd="${asal.dataset.cd}"]`)); a && a.focus() });
    d.addEventListener("click", e => { if (e.target === d) d.close() });
    document.body.append(d); GLGERAK.kunci(true); d.showModal(); return d;
  }

  addEventListener("hashchange", () => { const d = document.querySelector("dialog.kb-d[open]"); d && d.close() });

  const gagal = ({ judul, sebab, langkah }) => `<section class="blk kb-g" style="--b:#fbf6ea"><div class="wrap"><span class="labi think" aria-hidden="true"></span><h1>${judul}</h1><p>${sebab}</p><p>${langkah}</p>
    <div class="cta"><button type="button" class="btn p" data-muat>Coba lagi</button><a class="btn" href="#/">Ke Beranda</a><a class="btn" href="#/petunjuk/gagal-dimuat">Buka bantuan</a></div></div></section>`;
  document.addEventListener("click", e => { if (e.target.closest("[data-muat]")) location.reload() });
  /* dipanggil route() di js/09-app.js bila sebuah halaman melempar error saat digambar */
  function halaman(err, h) {
    console.error("[halaman]", h, err); const lat = /^latihan/.test(h), les = /^lesson/.test(h), pg = document.getElementById("pg");
    document.querySelectorAll("[data-v]").forEach(e => { e.hidden = e.dataset.v !== "page" }); document.body.dataset.view = "page"; document.title = "Gagal dimuat · GrowthLab";
    pg.innerHTML = gagal({ judul: lat ? "Latihan gagal dimuat" : les ? "Materi gagal dimuat" : "Halaman gagal dimuat", sebab: "Ada bagian yang tidak berhasil ditampilkan. Biasanya karena berkas situs terunduh sebagian atau browser masih memakai versi lama.",
      langkah: "Muat ulang halamannya dulu. Progres dan nilaimu yang sudah tersimpan tidak berubah. Kalau masih gagal, buka bantuan untuk langkah berikutnya." });
  }

  /* ---------- koneksi ---------- */
  const luring = () => { tutup("online"); bar("offline", { teks: "Kamu sedang offline. Pelajaran dan latihan tetap bisa dibuka, video perlu internet." }) };
  addEventListener("offline", luring);
  addEventListener("online", () => { const ada = wadah.querySelector('[data-kb="offline"]'); tutup("offline"); if (ada) bar("online", { teks: "Internet tersambung lagi.", ms: 4000 }) });
  if (!navigator.onLine) luring();

  /* ---------- penyimpanan: diperiksa saat dibuka dan sesudah setiap hasil belajar ---------- */
  const bisaSimpan = () => { try { localStorage.setItem("gl-t", "x".repeat(2048)); localStorage.removeItem("gl-t"); return true } catch (e) { return false } };
  const cekSimpan = () => { if (bisaSimpan()) return true; bar("simpan", { teks: "Browser menolak menyimpan data. Progres terbaru bisa hilang saat halaman ini ditutup.", aksi: ["Cara mengatasi", "#/petunjuk/tidak-tersimpan"] }); return false };
  addEventListener("load", () => { cekSimpan(); if (window.GLG) ["lesson", "quiz", "dnd", "sim", "uji"].forEach(t => GLG.on(t, cekSimpan));
    if (window.GLRUSAK) bar("rusak", { teks: "Sebagian data tersimpan tidak bisa dibaca dan sudah disisihkan.", aksi: ["Lihat pilihan", () => { tutup("rusak"); GLBELAJAR.ke("#/pengaturan", "st-cadangan") }] }) });
  return { bar, tutup, dialog, gagal, halaman, bisaSimpan };
})();
