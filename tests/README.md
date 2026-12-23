# Tes GrowthLab

Butuh Node.js. Untuk tes browser, pasang Playwright sekali: `npm i playwright@1.47.2` (di folder mana pun yang dipakai untuk menjalankan tes).

| Perintah | Isi |
|---|---|
| `node tests/t-core.js` | Validator data cerita + tes rumus, penyimpanan, migrasi (tanpa browser) |
| `node tests/serve.js` | Server statis lokal di port 8000 (dibutuhkan tes browser) |
| `node tests/t-sim.js chrome 1280` | Simulasi end-to-end (alur, refresh, Back/Forward, data lama/rusak/diblokir, debug) |
| `node tests/t-qa.js chrome` | QA akhir: semua ending lewat UI, konsistensi nilai di semua tampilan, klik beruntun, ubah ukuran, pindah tab/kasus, penyimpanan penuh, aksesibilitas dasar |
| `node tests/t-latihan.js chrome 1280 800` | Kuis & drag-and-drop |
| `node tests/t-kunci.js chrome 1280 800` | Kunci latihan: kuis, drag & drop, dan simulasi terkunci sampai semua pelajaran bab terkait selesai (pengguna baru, 4 dari 5 pelajaran, Bab 1 tuntas, Bab 1+2, semua selesai; tautan langsung; misi mingguan) |
| `node tests/t-smoke.js chrome 1280` | Semua halaman tanpa error console |
| `node tests/t-tur.js chrome 1280 800` | Panduan interaktif: semua langkah (letak kartu, sorotan, fokus), Kembali, keyboard, muat ulang, tombol Kembali browser, gulir, ubah ukuran, target hilang, jeda, pengulangan (tambahkan `reduce`, `dark`, atau `selesai`) |
| `t-warna.js` | Mode warna di Pengaturan: pratinjau, simpan, batal, reset, kontras WCAG, dan jarak warna benar/salah setelah simulasi buta warna |
| `node tests/t-gerak.js chrome 1280 800` | Sistem gerak: lama transisi, isi masuk, tiga mode gerakan, `prefers-reduced-motion`, gulir, frame lambat |
| `node tests/t-belajar.js chrome 1280 800` | Alur Tujuan sampai Progres: pemetaan tujuan ke soal, lima status capaian dari kuis sungguhan, ulasan setelah kuis, data rusak dan data lama, tata letak |
| `node tests/t-media.js chrome 1280 800` | Aksesibilitas multimedia: versi teks dan kontrol setiap video, video gagal dimuat lalu pulih, alternatif teks gambar, dan nama tombol di 31 halaman |
| `node tests/t-data.js chrome 1280 800` | Data dan cadangan: unduh dan pulihkan file sungguhan, 14 jenis file yang harus ditolak, format lama, gagal tulis lalu rollback, batalkan pemulihan, data rusak, penyimpanan ditolak, reset, hapus semua |
| `node tests/t-layanan.js chrome 1280 800` | Pusat bantuan (semua tautan), pencarian, halaman gagal digambar, skrip gagal diunduh, dan kabar offline |
| `node tests/t-tinjau.js chrome` | Regresi hasil tinjauan kode: dua tab, cadangan saat penyimpanan ditolak, kabar saat kuis, pencarian, capaian, pengumuman halaman |
| `node tests/t-tiga.js chrome 1440 900` | Kegiatan 3D di tiga pelajaran: pemuatan tertunda, titik, tahap, lapisan, soal, percakapan, kamera, peta 2D, keyboard, gagal unduh lalu coba lagi, tanpa WebGL, konteks hilang, memori setelah bolak-balik halaman, gerakan dikurangi, dan tata letak |
| `node tests/t-petunjuk.js chrome 1440 820` | Petunjuk langkah berikutnya: pop up per tahap, panah dan pil ke tombol berikutnya, setelah pelajaran dan bab selesai, latihan terkunci, sakelar di Pengaturan, dan menunggu panduan interaktif. |
| `node tests/t-touch.js` | Gestur sentuh drag-and-drop |
| `node tests/t-pwa.js chrome` | PWA: membangun situs ke folder sementara, cek manifest + ikon, service worker menyimpan file, pembaruan versi yang menunggu persetujuan pengguna, lalu server dimatikan dan situs tetap jalan (juga `webkit`) |

Tes lain (t-latihan, t-qa, t-sim, t-touch, t-smoke) mengisi semua pelajaran sebagai selesai lebih dulu supaya latihan terbuka; hanya t-kunci yang menguji keadaan terkunci.

Argumen browser: `chrome` atau `webkit`; tambahkan `reduce` untuk prefers-reduced-motion. Di browser, buka `index.html?debug=1#/latihan/sim` untuk melihat hasil validator, tes, dan tombol uji ending.
