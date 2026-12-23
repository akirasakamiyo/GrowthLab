/* ==================================================================
   PETUNJUK LANGKAH BERIKUTNYA (2026-12-24): untuk pengguna yang belum tahu harus menekan apa setelah mulai belajar.
   - Pop up  : satu kali per tahap (Tujuan, Peta konsep, Materi, pelajaran, Latihan, Progres), berisi apa yang dilakukan di halaman itu
               dan apa sesudahnya; juga setelah pelajaran pertama, setiap bab, dan seluruh materi ditandai selesai.
   - Panah   : kertas kuning yang menunjuk tombol berikutnya; saat tombolnya di luar layar berubah menjadi pil "Selanjutnya: ...".
               Digambar oleh js/24-pemandu.js (GLPemandu.tunjuk), jadi tidak bertumpuk dengan hint di dalam pelajaran.
   Urutan tahap berasal dari GLBELAJAR.TAHAP. Tidak tampil selama panduan interaktif, dialog, menu HP, chat, kuis, atau simulasi terbuka.
   Status di localStorage "gl-petunjuk": { mati: true bila dimatikan, lihat: { kunci petunjuk yang sudah dilihat: 1 } }.
   API: GLPTJ.nyala(), GLPTJ.atur(true|false); menyalakan lagi mengulang semua petunjuk.
   ================================================================== */
window.GLPTJ = (() => {
  const KUNCI = "gl-petunjuk", TAHAP = GLBELAJAR.TAHAP, $ = s => document.querySelector(s);
  const baca = () => { try { const d = JSON.parse(localStorage.getItem(KUNCI) || "{}"); return d && typeof d === "object" ? { mati: d.mati === true, lihat: d.lihat && typeof d.lihat === "object" ? d.lihat : {} } : { mati: false, lihat: {} } } catch (e) { return { mati: false, lihat: {} } } };
  let S = baca(), kunciHint = "", hint = null, nanti = null;
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(S)) } catch (e) {} };
  const sudah = k => { S.lihat[k] = 1; simpan() };
  const ke = h => { location.hash = h };

  /* ---------- halaman mana yang sedang dibuka ---------- */
  const halaman = () => { const h = location.hash;
    if (h === "" || h === "#/") return "home";
    if (/^#\/lesson\/\d+-\d+/.test(h)) return "lesson";
    const m = h.match(/^#\/(tujuan|peta|progres)$|^#\/(course)(?:\/\d+)?$|^#\/(latihan)(?:\/(?:kuis|dnd|sim))?$/); return m ? m[1] || m[2] || m[3] : "" };
  const bebas = () => GLTUR.fase === "mati" && !$("#zpre") && !$("dialog[open],.gx-dlg,.gst-modal:not([hidden]),.chat.open") && !document.body.classList.contains("sbn-open")
    && !document.documentElement.classList.contains("gx-lock") && !(window.GLTR && GLTR.aktif());

  /* ---------- isi pop up per tahap: [judul, di halaman ini, sesudahnya, [label tombol, alamat]] ---------- */
  const babSiap = () => C.chapters.findIndex((_, i) => GLK.chDone(i));
  const POP = {
    tujuan: () => ["Mulai dari tujuan", "Baca sekilas apa yang akan bisa kamu lakukan. Tidak perlu dihafal.", "Kalau sudah, tekan tombol kuning <b>Lanjut ke Peta konsep</b>.", ["Ke Peta konsep", "#/peta"]],
    peta: () => ["Lihat gambaran besarnya", "Semua bab dan pelajaran ada di satu gambar. Cukup lihat urutannya, belum perlu membuka semuanya.", "Kalau sudah, tekan tombol kuning <b>Buka materi</b>.", ["Ke Materi", "#/course"]],
    course: () => ["Di sini tempat belajarnya", `Ada ${total} pelajaran singkat dalam ${C.chapters.length} bab. Pelajaran terbuka satu per satu, jadi kamu tidak perlu memilih.`, "Tekan tombol kuning di bawah judul. Tombol itu selalu membuka pelajaran yang belum selesai.", ["Buka pelajaranku", done.size < total ? GLK.nextHref() : "#/latihan"]],
    lesson: () => ["Cara belajar di sini", "Gulir ke bawah: baca materinya, coba aktivitasnya, lalu jawab <b>Cek cepat</b>.", "Di bagian paling bawah, tekan <b>Tandai selesai</b>. Pelajaran berikutnya langsung terbuka."],
    latihan: () => babSiap() < 0 ? ["Latihan masih terkunci", "Isinya kuis, drag &amp; drop, dan simulasi kasus kerja. Semuanya terbuka setelah pelajaran di babnya selesai.", "Selesaikan dulu semua pelajaran di satu bab, lalu kembali ke sini.", ["Lanjut belajar", GLK.nextHref()]]
      : ["Saatnya latihan", "Mulai dari <b>Kuis</b>, lanjut ke <b>Drag &amp; drop</b>, lalu <b>Simulasi</b>.", "Setelah latihan, buka <b>Progres</b> untuk melihat hasil dan apa yang perlu diulang."],
    progres: () => ["Cek hasil belajarmu", "Di sini terlihat pelajaran yang selesai, tujuan yang tercapai, dan nilaimu.", "Bingung mau lanjut ke mana? Tombol kuning di bawah judul selalu menunjukkan langkah berikutnya."]
  };
  function popup(judul, isi, tombol) {
    GLPemandu.tunjuk(null); hint = null; kunciHint = "";
    GLKABAR.dialog({ judul, isi, tombol }).classList.add("ptj-d");
  }
  const MATI = ["Matikan petunjuk", "ptj-mati", () => { atur(false); toast("Petunjuk dimatikan. Nyalakan lagi di Pengaturan.") }];
  function popTahap(k) {
    const [judul, sini, lalu, aksi] = POP[k](), n = TAHAP.findIndex(x => x[0] === (k === "lesson" ? "course" : k));
    sudah("p-" + k);
    popup(judul, `<div class="ptj-a"><span class="labi idle" aria-hidden="true"></span><div><p class="ptj-k">Langkah ${n + 1} dari ${TAHAP.length}: ${TAHAP[n][1]}</p>
      <div class="ptj-b" aria-hidden="true">${TAHAP.map((_, i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</div></div></div>
      <dl class="ptj-l"><div><dt>Di sini</dt><dd>${sini}</dd></div><div><dt>Setelah itu</dt><dd>${lalu}</dd></div></dl>`,
      [["Oke, mengerti", "p"], ...(aksi ? [[aksi[0], "", () => ke(aksi[1])]] : []), MATI]);
  }

  /* ---------- pop up setelah "Tandai selesai" ---------- */
  function popSelesai() {
    const [i, j] = cur, semua = done.size >= total, bab = GLK.chDone(i), k = semua ? "s-semua" : bab ? "s-bab" + i : "s-satu";
    if (S.lihat[k] || (k === "s-satu" && done.size > 1)) return;
    const [a, b] = semua ? [] : nextUp(), kuis = ["Kerjakan Kuis Bab " + (i + 1), "p", () => ke("#/latihan/kuis/b" + i)], lanjut = g => [bab ? `Lanjut ke Bab ${a + 1}` : "Buka pelajaran berikut", g, () => ke(`#/lesson/${a}-${b}`)];
    const isi = t => `<div class="ptj-a"><span class="labi happy" aria-hidden="true"></span><p>${t}</p></div>`;
    sudah(k);
    if (semua) popup("Semua materi selesai!", isi("Tinggal latihan. Kerjakan kuis, drag &amp; drop, dan simulasi untuk membuka nilai akhir dan sertifikat."), [["Buka Latihan", "p", () => ke("#/latihan")], ["Nanti dulu", ""]]);
    else if (bab) popup(`Bab ${i + 1} selesai!`, isi(`Kuis Bab ${i + 1} sekarang terbuka. Kerjakan selagi masih ingat, atau lanjut ke ${esc(C.chapters[a].t)} dulu.`), [kuis, lanjut("")]);
    else popup("Pelajaran pertama selesai!", isi(`Berikutnya: <b>${esc(C.chapters[a].l[b].t)}</b>. Ulangi cara yang sama sampai semua pelajaran di Bab ${a + 1} selesai, lalu kuisnya terbuka.`), [lanjut("p"), ["Tetap di sini", ""]]);
  }
  /* pop up menunggu sebentar supaya centang dan XP di tombolnya sempat terlihat; dibatalkan bila halamannya sudah ditinggalkan */
  document.addEventListener("click", e => {
    if (S.mati || !e.target.closest("#mark") || !done.has(cur.join("-"))) return;
    nanti = { h: location.hash, t: Date.now() + 1100 };
  });

  /* ---------- panah ke tombol berikutnya ---------- */
  const tampak = e => { const r = e.getBoundingClientRect(); return r.bottom > 92 && r.top < innerHeight - 40 };
  /* tombol yang sama ada di atas dan di bawah halaman: pilih yang sedang terlihat */
  const salahSatu = (...q) => () => { const a = q.map($).filter(Boolean); return a.find(tampak) || a[0] || null };
  const baru = () => done.size < 3;
  const HINT = {
    home: () => !done.size && { el: () => $(".hero .btn.p"), t: "Mulai dari sini", s: "Tekan tombol kuning ini.", pil: "Mulai belajar" },
    tujuan: () => ({ el: salahSatu(".phr .btn.p", ".thn .btn.p"), t: "Sudah dibaca? Tekan ini", s: "Berikutnya langkah 2 dari 5: Peta konsep.", pil: "Peta konsep" }),
    peta: () => ({ el: salahSatu(".phr .btn.p", ".thn .btn.p"), t: "Lanjut lewat sini", s: "Berikutnya langkah 3 dari 5: Materi.", pil: "Materi" }),
    course: () => baru() && { el: () => $("#cont"), t: done.size ? "Lanjutkan di sini" : "Mulai belajar di sini", s: "Tombol ini membuka pelajaran yang belum selesai.", pil: done.size ? "Lanjut belajar" : "Pelajaran 1" },
    lesson: () => done.has(cur.join("-")) && done.size <= 3 && { el: () => $("#nextl"), t: "Sudah selesai. Lanjut!", s: "Tekan ini untuk pelajaran berikutnya.", pil: "Pelajaran berikut" },
    latihan: () => { const i = babSiap(), b = (GLX.load().kuis || {}).best || {};
      if (i < 0) return { el: () => $("#lt-kuis"), t: "Masih terkunci", s: "Selesaikan pelajaran satu bab dulu. Tekan di sini untuk lanjut belajar.", pil: "Lanjut belajar", aksi: () => ke(GLK.nextHref()) };
      return !Object.keys(b).length && { el: () => $("#lt-kuis"), t: "Mulai dari kuis", s: `Tekan di sini untuk membuka Kuis Bab ${i + 1}.`, pil: `Kuis Bab ${i + 1}`, aksi: () => ke("#/latihan/kuis/b" + i) } },
    progres: () => ({ el: () => $(".phr .btn.p"), t: "Ini langkah berikutnya", s: "Dipilih dari hasil belajarmu sejauh ini.", pil: ($(".phr .btn.p") || {}).textContent || "" })
  };
  /* petunjuk dibuat ulang hanya bila halaman atau jumlah pelajaran selesai berubah */
  function panah(k) {
    const kunci = k + "|" + location.hash + "|" + done.size; if (kunci === kunciHint) return;
    kunciHint = kunci; const h = HINT[k] && !S.lihat["h-" + k] && HINT[k]();
    hint = h || null; if (h) h.tutup = () => { sudah("h-" + k); hint = null; GLPemandu.tunjuk(null) };
  }
  /* tahap yang tombolnya sudah pernah ditekan tidak perlu ditunjuk lagi */
  document.addEventListener("click", e => { const k = halaman(); if (hint && /^(home|tujuan|peta|progres)$/.test(k) && e.target.closest(".btn.p") && e.target.closest(".btn.p") === hint.el()) sudah("h-" + k) }, true);

  function detak() {
    if (S.mati) return GLPemandu.tunjuk(null);
    if (nanti && nanti.h !== location.hash) nanti = null;
    const k = halaman(); if (!k || !bebas()) return GLPemandu.tunjuk(null);
    /* penyimpanan diblokir browser: pop up akan berulang di setiap pemuatan, jadi cukup panahnya saja */
    if (POP[k] && !S.lihat["p-" + k] && GLKABAR.bisaSimpan()) return popTahap(k);
    if (nanti && Date.now() > nanti.t) { nanti = null; popSelesai(); if (!bebas()) return }
    panah(k); GLPemandu.tunjuk(hint);
  }
  function atur(nyala) { S = { mati: !nyala, lihat: {} }; kunciHint = ""; simpan(); detak() }
  /* dimuat sebelum js/09-app.js karena halaman Pengaturan memakainya sejak penggambaran pertama; pemeriksaan baru berjalan setelah semua skrip siap */
  document.addEventListener("DOMContentLoaded", () => setInterval(detak, 350));
  return { nyala: () => !S.mati, atur };
})();
