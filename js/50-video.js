/* ==================================================================
   AKSESIBILITAS VIDEO (2026-12-24): putar/jeda, volume, kecepatan, versi teks, dan keadaan gagal dimuat.
   Semua video GrowthLab tidak punya narasi: isinya tulisan bergerak dengan musik dan efek suara, jadi tidak ada ucapan untuk dijadikan subtitle.
   Sebagai gantinya tiap video punya versi teks di TEKS: [detik, isi], disalin dari tulisan yang benar-benar tampil di video.
   Video baru wajib ditambahkan di sini; tests/t-media.js gagal bila ada video di halaman tanpa versi teks.
   Dipanggil dari pengikat video di js/16-beranda-efek.js.
   ================================================================== */
window.GLVID = (() => {
  const TEKS = {
    promo: [[0, "Kenali diri, baru lamar kerja."], [7.5, "Everything you need to get hired (semua yang kamu butuhkan untuk diterima kerja): Learn, Feel, Think, Work, Ask."], [12, "Logo GrowthLab. Your journey to personal growth (perjalananmu untuk bertumbuh)."], [15, "Explore the platform (jelajahi situsnya). Tampilan Beranda: ajakan melanjutkan pelajaran dan papan Perjalananmu."], [21, "Your whole course, one place (semua materi di satu tempat). Tampilan Ringkasan kursus."], [27, "Learn, Practice, Grow (belajar, berlatih, bertumbuh). Tampilan pelajaran interaktif, kuis, dan simulasi kasus kerja."], [35, "Meet Labi, your learning companion (kenalan dengan Labi, teman belajarmu). Labi menjawab pertanyaan di halaman pelajaran."], [44, "Every step counts (setiap langkah berarti). Papan Perjalananmu dan panel Perjalanan karier berisi level serta profil kesiapan kerja."], [52, "Free. No account. Works offline. (Gratis, tanpa akun, bisa dipakai tanpa internet.)"], [55, "GrowthLab. Kenali diri, baru lamar kerja."]],
    tutorial: [[0, "Cara pakai GrowthLab: 4 langkah, 1 menit."], [6, "Langkah 1, pilih bab. Buka menu Materi, lalu pilih salah satu dari tiga bab: Self-Management, Emotional Intelligence, atau Thinking Skill."], [17, "Langkah 2, baca, lalu tandai selesai. Baca uraian, konsep, diagram, dan contohnya. Tekan Tandai selesai, lalu lanjut ke Pelajaran berikut."], [30, "Langkah 3, progres tersimpan sendiri. Tanpa akun. Progresmu tersimpan di browser ini dan lingkaran progres ikut terisi."], [38, "Langkah 4, kerjakan latihan. Buka menu Latihan: kuis, drag & drop, dan simulasi. Tiap latihan terbuka setelah semua pelajaran di babnya selesai. Nilai akhir = 30% kuis + 70% simulasi."], [51, "Bingung? Tanya aja. Tombol Kembali dan Bingung? Tanya selalu ada di pojok kanan bawah."], [56, "Siap? Mulai dari Bab 1."]],
    tujuan: [[0, "Tahu arah, baru jalan."], [5, "Rumus tujuan ABCD. Tiap tujuan ditulis dengan empat bagian: Audience (siapa yang belajar), Behavior (bisa melakukan apa), Condition (dalam kondisi apa), dan Degree (seberapa baik)."], [12, "Contohnya: peserta mampu memetakan kekuatan dirinya dengan metode S.I.G.N. setelah mempelajari materi dan contoh kasus, minimal tiga kekuatan yang sesuai."], [18, "Diukur, bukan ditebak. Ada 15 tujuan, satu per pelajaran, lima di setiap bab."], [25, "Labi: Tujuannya jelas, yuk mulai!"]],
    peta: [[0, "Semua isi, satu peta."], [5, "Gambaran besar: Self Development for Job Seeker terdiri dari tiga bab (Self-Management, Emotional Intelligence, Thinking Skill), masing-masing lima pelajaran."], [12, "Cara membaca: garis jadi kalimat. Contohnya, Recognise Your Strengths dikenali lewat Metode S.I.G.N."], [18, "Klik kotaknya, pelajarannya langsung terbuka. Kotak bercentang berarti sudah selesai."], [25, "Labi: Lihat gambaran besarnya!"]],
    kenal: [[0, "Kenalan sama materinya: 3 bab, 15 pelajaran, soft skill kerja."], [5.5, "Bab 1, Self-Management. Kenali kekuatan diri, kelola pikiran dan perasaan, lalu jaga dirimu tetap sehat. Isinya Recognise Your Strengths; Thoughts, Feelings, & What You Do; Change Your Thinking; Problem Solving; Keeping Well."], [11.5, "Bab 2, Emotional Intelligence. Pahami emosi diri dan orang lain, lalu hadapi stres, kritik, dan kegagalan. Isinya Emotional and Social Awareness; Facing Stress and Burnout; Criticism, Weakness and Failure; Happiness in Life; Communicate with Empathy."], [17.5, "Bab 3, Thinking Skill. Lima cara berpikir untuk mengambil keputusan karier yang tepat: System, Critical, Strategic, Reflective, dan Creative Thinking."], [23.5, "Tiap bab ditutup latihan dan simulasi: kuis (bobot 30%), drag & drop (untuk latihan), dan simulasi (bobot 70%)."], [27, "Siap? Mulai dari Bab 1."]],
    latihan: [[0, "Latihan dulu, wawancara kemudian."], [5, "Kuis: 48 soal pilihan ganda, masuk nilai 30%. Contoh soal tampil bersama empat pilihan jawaban, lalu jawaban yang benar ditandai centang."], [12, "Drag & drop: 8 set. Seret kartu ke kotak yang tepat, untuk latihan. Contohnya memilah gejala stres dan burnout."], [18, "Simulasi: 3 skenario kasus kerja bercabang, masuk nilai 70%. Contohnya menghadapi kritik keras dari atasan saat magang."], [24.5, "Nilai akhir = 30% kuis + 70% simulasi. Contoh: kuis 80 dan simulasi 89 menghasilkan 86,3, kategori Sangat Siap Kerja."]],
    katalog: [[0, "15 pelajaran, 3 bab."], [5, "Satu rak, semua isi: kelima belas pelajaran ditampilkan sebagai kartu per bab."], [12, "Ketik, langsung ketemu. Contohnya mengetik “stres” menampilkan Facing Stress and Burnout."], [18, "Mau mulai dari mana? Pilih Bab 1, Bab 2, atau Bab 3 untuk menyaring daftar pelajaran."], [24, "Labi: Pilih satu, lalu mulai!"]],
    petunjuk: [[0, "Empat langkah, langsung lancar."], [5, "Ikuti urutannya: 1. Pilih bab di menu Materi. 2. Baca, lalu tandai selesai. 3. Kerjakan latihan: kuis, drag & drop, dan simulasi. 4. Bingung? Tanya lewat tombol di kanan bawah."], [12, "Progres tersimpan sendiri, tanpa akun. Progres dan nilai tersimpan otomatis di browser ini. Lanjutkan kapan saja."], [18, "Labi: Siap? Ayo mulai!"]],
    faq: [[0, "Ada tanya? Ada jawab. Seputar materi, nilai, dan sertifikat."], [5, "Klik pertanyaannya, langsung terjawab. Contoh: Bagaimana nilai akhir dihitung? 30% kuis pilihan ganda + 70% simulasi, dengan batas lulus pilihan ganda 70."], [12, "Masih bingung? Pakai tombol Bingung? Tanya, tulis pertanyaan di halaman Kontak, atau baca lagi materinya."], [18, "Labi: Tanya aja, nggak apa-apa!"]],
    glosarium: [[0, "87 istilah, satu kamus, dari ketiga bab."], [5, "Asing? Ada artinya. Contohnya Self-talk, Thinking traps, 5 Whys, Eustress, Burnout, Active listening, Feedback loop, Confirmation bias, dan Mind mapping."], [12, "Ketik, langsung ketemu. Contoh: Burnout adalah kelelahan kronis akibat stres berkepanjangan, dibahas di Bab 2, Facing Stress and Burnout."], [18, "Labi: Istilah asing? Cek di sini!"]],
    referensi: [[0, "15 rujukan, satu daftar: buku, jurnal, dan artikel."], [5, "Tiap pelajaran ada sumbernya, misalnya Buckingham, Dweck, Goleman, Maslach dan Leiter, Greenberger dan Padesky, serta seri soft skill MySkill."], [12, "Siap dikutip. Satu klik, rujukan tersalin lengkap dalam format APA."], [18, "Labi: Belajar dari sumbernya!"]],
    kontak: [[0, "Punya masukan? Tulis aja: saran, pertanyaan, atau temuan bug."], [5, "Tiga kolom, selesai: isi nama, email, dan pesan, lalu tekan Kirim pesan."], [12, "Mau jawaban cepat? Cek FAQ, pakai Bingung? Tanya, atau lanjut belajar karena progresmu tersimpan otomatis."], [18, "Labi: Masukanmu berarti!"]],
    privasi: [[0, "Datamu tetap di sini. Tanpa akun, tersimpan di browser."], [5, "Yang disimpan cuma ada di browsermu: progres pelajaran (mer-done), hasil latihan (gl-latihan), dan pilihan tampilan (gl-pref)."], [12, "Hapus kapan saja. Hasil latihan bisa dihapus di menu Latihan, tidak ada layanan luar yang dipakai, dan pesan di formulir kontak tidak dikirim ke mana pun."], [18, "Labi: Datamu, kendalimu."]],
    tentang: [[0, "Dibuat untuk pencari kerja. Kelompok 8, Teknologi Pendidikan UNJ."], [5, "Semua dalam satu situs: 3 bab materi, 15 pelajaran, 48 soal kuis, 8 set drag & drop, dan 3 simulasi kasus."], [12, "Ini Labi. Aku labu Erlenmeyer yang menumbuhkan tunas: belajar lewat mencoba, lalu tumbuh."], [18, "Labi: Yuk, mulai belajar!"]]
  };
  const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const nama = v => ((v.currentSrc || v.getAttribute("src") || "").match(/([\w-]+)\.mp4/) || [])[1];
  const mm = t => Math.floor(t / 60) + "." + String(Math.floor(t % 60)).padStart(2, "0");
  const SV = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = { putar: SV('<path class="f" d="M9 6.4l9.5 6.1L9 18.6z"/><path d="M7.8 5.2l9.6 6.2-9.6 6.2z"/>'), jeda: SV('<path class="f" d="M8 6h3.2v13H8zM15 6h3.2v13H15z"/><path d="M6.8 5H10v13H6.8zM13.8 5H17v13h-3.2z"/>'), teks: SV('<path class="f" d="M5 6h15v13H5z" opacity=".35"/><path d="M4 5h15.5v13H4zM7 9h9.5M7 11.8h9.5M7 14.6h5.5"/>') };
  const CEPAT = [1, 1.25, 1.5, 0.75], n = x => String(x).replace(".", ",");
  let no = 0;

  /* bar = baris tombol di bawah video (js/16), snd = tombol suara yang sudah ada */
  function pasang(v, bar, snd) {
    const main = document.createElement("button"), laju = document.createElement("button"), vol = document.createElement("input"), T = TEKS[nama(v)];
    main.type = laju.type = "button"; main.className = "promo-snd vbt"; laju.className = "promo-snd vbt vlj";
    vol.type = "range"; vol.className = "vvol"; vol.min = 0; vol.max = 100; vol.step = 5; vol.setAttribute("aria-label", "Volume video"); vol.title = "Volume video";
    const gMain = () => { const p = v.paused; main.innerHTML = p ? IC.putar : IC.jeda; main.title = p ? "Putar video" : "Jeda video"; main.setAttribute("aria-label", main.title) };
    /* jeda oleh pengguna harus bertahan: pemutar otomatis di js/16 melewati video bertanda data-jeda */
    main.onclick = () => { if (v.paused) { delete v.dataset.jeda; v.dataset.user = 1; const p = v.play(); p && p.catch(() => {}) } else { v.dataset.jeda = 1; v.pause() } };
    ["play", "pause", "emptied"].forEach(e => v.addEventListener(e, gMain)); gMain();
    const gLaju = () => { laju.textContent = n(v.playbackRate) + "x"; laju.title = "Kecepatan video " + n(v.playbackRate) + " kali"; laju.setAttribute("aria-label", laju.title + ". Tekan untuk mengganti") };
    laju.onclick = () => { v.playbackRate = v.defaultPlaybackRate = CEPAT[(CEPAT.indexOf(v.playbackRate) + 1) % CEPAT.length]; gLaju() }; gLaju();
    const gVol = () => { const x = Math.round((v.muted ? 0 : v.volume) * 100); vol.hidden = v.muted; vol.value = x; vol.style.setProperty("--v", x + "%"); vol.setAttribute("aria-valuetext", x + " persen") };
    vol.oninput = () => { GLP.set({ volume: +vol.value, muted: false }); v.volume = vol.value / 100 }; v.addEventListener("volumechange", gVol); gVol();
    /* panah kiri/kanan di salah satu tombol: mundur/maju 5 detik */
    bar.addEventListener("keydown", e => { if (e.target === vol || !/^Arrow(Left|Right)$/.test(e.key) || !v.duration) return; e.preventDefault(); v.currentTime = Math.max(0, Math.min(v.duration - .1, v.currentTime + (e.key === "ArrowRight" ? 5 : -5))) });
    bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Kontrol video");
    bar.prepend(main); snd.after(vol, laju);
    if (T) {
      const tb = document.createElement("button"), kot = document.createElement("div"), id = "vteks" + ++no;
      tb.type = "button"; tb.className = "promo-snd vbt vtk"; tb.innerHTML = IC.teks + "<span>Teks</span>"; tb.setAttribute("aria-controls", id); tb.title = "Baca versi teks video";
      kot.className = "vteks"; kot.id = id; kot.innerHTML = `<b>Versi teks video</b><p>Video ini tidak punya narasi, hanya musik dan efek suara, jadi tidak ada subtitle. Isi yang tampil di layar ditulis lengkap di sini. Tekan waktunya untuk melompat ke bagian itu.</p><ol>${T.map(([t, x]) => `<li><button type="button" data-t="${t}" aria-label="Putar dari ${mm(t).replace(".", " menit ")} detik">${mm(t)}</button><span>${esc(x)}</span></li>`).join("")}</ol>`;
      const buka = o => { kot.hidden = !o; tb.setAttribute("aria-expanded", o); tb.setAttribute("aria-label", o ? "Tutup versi teks video" : "Baca versi teks video") };
      tb.onclick = () => buka(kot.hidden);
      kot.onclick = e => { const b = e.target.closest("[data-t]"); if (!b) return; delete v.dataset.jeda; v.dataset.user = 1; v.currentTime = +b.dataset.t; const p = v.play(); p && p.catch(() => {}) };
      laju.after(tb); bar.after(kot); buka(GLP.get().transcript && !v.closest("#hero-art"));
    }
    /* gagal dimuat (biasanya tanpa internet: video tidak ikut disimpan untuk dipakai offline) */
    const gagal = () => {
      const f = v.parentNode; if (!f || f.querySelector(".vgagal")) return; const e = document.createElement("div"); e.className = "vgagal"; e.setAttribute("role", "status"); v.pause();
      e.innerHTML = `<b>${navigator.onLine ? "Video belum bisa dimuat" : "Kamu sedang offline"}</b><p>${navigator.onLine ? "Koneksinya mungkin terputus." : "Video butuh internet."}${T ? " Kamu tetap bisa membaca versi teksnya." : ""}</p><button type="button" class="btn p">Coba lagi</button>`;
      const ulang = x => { removeEventListener("online", ulang); e.remove(); v.load(); if (!v.dataset.jeda && (x.type === "click" || v.dataset.user || GLP.autoplay())) { const p = v.play(); p && p.catch(() => {}) } };
      e.querySelector("button").onclick = ulang; addEventListener("online", ulang); f.append(e);
    };
    v.addEventListener("error", gagal); if (v.error) gagal();
  }
  return { TEKS, pasang, nama };
})();
