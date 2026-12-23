# Daftar periksa rilis GrowthLab

Dijalankan sebelum setiap `tools/build-pages.sh --push`. Perintah lengkap tiap tes ada di `tests/README.md`.

| No | Pemeriksaan | Cara memeriksa |
|---|---|---|
| 1 | Build berhasil | `node tests/t-pwa.js chrome` (membangun ke folder sementara) |
| 2 | Tidak ada error kritis | `t-core`, `t-smoke`, `t-qa` |
| 3 | Fitur utama lolos | `t-belajar`, `t-latihan`, `t-kunci`, `t-sim`, `t-touch`, `t-tur`, `t-layanan` |
| 4 | Responsif | `t-smoke` 1280 dan 390, `t-data` dan `t-layanan` 1280 dan 390, tangkapan layar 1440, 820, 390 |
| 5 | Aksesibilitas | `t-media`, `t-warna`, `t-gerak` |
| 6 | Data pengguna aman | `t-data` (data lama, data rusak, penyimpanan penuh) |
| 7 | Cadangan dan pemulihan | `t-data` (unduh, pulihkan, tolak, rollback, batalkan) |
| 8 | Pembaruan aman | `t-pwa` chrome dan webkit (versi baru menunggu, cache lama utuh, progres tetap) |
| 9 | Perubahan terdokumentasi | pesan commit, `tests/README.md`, komentar kepala berkas |

Sesudah push: buka situs, pastikan `?v=<commit>` di sumber halaman adalah commit terbaru.

## Aturan data

- Kunci localStorage baru wajib didaftarkan di `INV` (`js/52-cadangan.js`). `t-data` gagal bila ada yang terlewat.
- Bila isi file cadangan berubah, naikkan `VERSI` dan tambahkan entri `KUNCI`. File versi lama harus tetap diterima.
- Pemeriksaan (`CEK`) harus menerima data dari pemakaian sungguhan, termasuk XP negatif dari petunjuk kuis.
- Jangan mengirim data pengguna keluar dan jangan menaruh kunci API di kode frontend.

## Batas yang diketahui

- Tidak ada akun atau server, jadi progres tidak tersinkron antarperangkat. Pemindahan hanya lewat file cadangan.
- Video tidak disimpan untuk offline.
- File cadangan berupa teks biasa tanpa enkripsi.
- Pemindaian keamanan dinamis (HawkScan) belum pernah dijalankan karena kunci dan runtime-nya belum tersedia.
