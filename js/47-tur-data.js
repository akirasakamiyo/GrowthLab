/* ==================================================================
   ISI PANDUAN INTERAKTIF (2026-12-24). Mesin: js/48-tur.js, gaya: css/33-tur.css.
   Menambah, menghapus, atau mengurutkan langkah cukup dari daftar ini. Kolom tiap langkah:
   - id     : nama tetap; disimpan di browser supaya panduan bisa dilanjutkan setelah halaman dimuat ulang
   - rute   : alamat halaman langkah ini
   - di     : (opsional) pola alamat lain yang masih dianggap halaman yang sama
   - target : [selector, ajakan khusus] dari yang paling diutamakan; yang dipakai adalah yang pertama terlihat
              (sidebar di laptop dan tablet, tombol Menu di HP). Ajakan hanya diisi bila targetnya boleh diketuk
              untuk lanjut ke langkah berikutnya.
   - judul, isi : satu langkah menjelaskan satu hal saja
   - posisi : sisi kartu yang dicoba lebih dulu (kanan, kiri, bawah, atas); bila tidak muat, mesin memilih sisi lain
   - ruang  : (opsional) jarak sorotan ke elemen [atas, kanan, bawah, kiri] dalam px
   - puncak : (opsional) gulir ke atas halaman dulu, untuk elemen yang menempel di bar atas
   ================================================================== */
window.GLTUR_LANGKAH = [
  { id: "menu", rute: "#/", posisi: "kanan", puncak: true, target: [[".sbn-nav"], ["#burger"]],
    judul: "Ini menu utamamu", isi: "Semua halaman GrowthLab dibuka dari sini: tujuan, peta konsep, materi, latihan, progres, sampai pengaturan." },
  { id: "tujuan", rute: "#/", posisi: "kanan", puncak: true, target: [['.sbn-nav [data-sk="tujuan"]', "Klik menu Tujuan"], [".hero .btn.p", "Ketuk tombol ini"], ["#burger"]],
    judul: "Mulai dari tujuan", isi: "Lihat dulu kemampuan yang akan kamu kuasai, supaya belajarmu punya arah." },
  { id: "materi", rute: "#/tujuan", posisi: "kanan", puncak: true, target: [['.sbn-nav [data-sk="course"]', "Klik menu Materi"], [".thp", "Ketuk angka 3, Materi"], ["#burger"]],
    judul: "Lanjut ke Materi", isi: "Ada 15 pelajaran singkat dalam 3 bab. Kerjakan berurutan, karena pelajaran berikutnya terbuka setelah yang sebelumnya selesai." },
  { id: "progres", rute: "#/course", di: /^#\/course(\/|$)/, posisi: "atas", target: [["[data-v=course] .panel .pr"]],
    judul: "Pantau progresmu", isi: "Lingkaran ini terisi setiap kali satu pelajaran selesai. Progres tersimpan otomatis di browser ini, tanpa perlu akun." },
  { id: "karier", rute: "#/course", di: /^#\/course(\/|$)/, posisi: "kanan", target: [[".sbn-me"], ["#gx-card"]],
    judul: "Naikkan levelmu", isi: "Belajar memberi kamu XP. Buka Perjalanan karier untuk melihat level, lencana, dan sertifikat." },
  { id: "lanjut", rute: "#/course", di: /^#\/course(\/|$)/, posisi: "kanan", target: [["#cont", "Tekan tombol ini"]],
    judul: "Masuk ke pelajaran", isi: "Tombol ini selalu membawamu ke pelajaran yang belum selesai, jadi kamu tidak perlu mencari-cari." },
  { id: "coba", rute: "#/lesson/0-0", di: /^#\/lesson\//, posisi: "atas", target: [["#lart section.lab:not(#cek)"], ["#coba"]],
    judul: "Coba sendiri", isi: "Selesai membaca, praktikkan lewat aktivitas interaktif di setiap pelajaran." },
  { id: "tandai", rute: "#/lesson/0-0", di: /^#\/lesson\//, posisi: "atas", target: [["#mark"]],
    judul: "Tandai selesai", isi: "Sudah paham isinya? Tekan tombol ini supaya progresmu bertambah dan pelajaran berikutnya terbuka." },
  { id: "latihan", rute: "#/latihan", posisi: "atas", target: [[".lx-tabs2"]],
    judul: "Pilih latihanmu", isi: "Ada kuis, drag & drop, dan simulasi kasus kerja. Latihan terbuka setelah pelajaran di babnya selesai." },
  { id: "nilai", rute: "#/latihan", posisi: "kanan", target: [["#pg .btn.p"]],
    judul: "Lihat nilai akhir", isi: "Nilai akhirmu gabungan dari 30% kuis dan 70% simulasi." },
  { id: "labi", rute: "#/latihan", posisi: "atas", ruang: [40, 10, 10, 10], target: [["#chatfab"]],
    judul: "Bingung? Tanya Labi", isi: "Labi siap menjawab pertanyaan soal materi, istilah, dan cara memakai GrowthLab di halaman mana pun." },
  { id: "ulang", rute: "#/latihan", posisi: "kanan", puncak: true, target: [['.sbn-nav [data-sk="pengaturan"]'], ["#burger"]],
    judul: "Butuh panduan ini lagi?", isi: "Buka Pengaturan, lalu pilih Panduan interaktif di bagian Tentang GrowthLab. Bisa diulang kapan saja." }
];
