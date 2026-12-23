/* Isi materi 3D (2026-12-24). Kunci = "bab-pelajaran", dipakai js/55-tiga-dimensi.js. Seluruh penjelasan ada di sini sebagai teks,
   jadi tetap terbaca walau ruang 3D tidak bisa dimuat.
   adegan : nama ruang di js/3d/adegan.js        sesudah : tampil setelah bagian ke-n (0 = pertama)
   titik  : bagian yang bisa dipilih; x,y = letaknya di peta 2D (kanvas 420 x 400); isi mengikuti urutan `baris`
   garis  : panah hubungan; jenis "kuat" = siklus penguat, "imbang" = siklus penyeimbang; l = geser lengkung panah, c = titik lengkung, m = letak tulisan
   tab    : kegiatan. jenis: bagian | tahap | lapis | soal | cerita
   keadaan (di tahap, lapis, soal): sorot = titik yang disorot, garis = panah yang tampil, data = untuk adegan, status = {titik: [teks, 0 biasa | 1 naik | 2 berat | 3 membaik]}
   Kasus kafe sepenuhnya mengikuti bagian Contoh di pelajaran System Thinking. Ruang rapat dan percakapan dengan Fajar disusun untuk latihan ini
   dari prinsip yang ada di pelajarannya (contoh Gita di Communicate with Empathy); perlu ditinjau tim materi seperti isi lain. */
window.GL3D_DATA = {
"2-0": {
  adegan: "kafe", sesudah: 2, h: "Lihat sistemnya bekerja di kafe Nanda", ruang: "Kafe 3D", peta: "Peta sistem 2D",
  intro: "Contoh tadi terjadi di tempat ini. Pilih satu bagian untuk melihat hubungannya, jalankan jam makan siang, lalu telusuri gunung esnya.",
  baris: ["Fungsi", "Hubungan", "Dampak ke sistem"],
  titik: {
    daring: { t: "Pesanan daring", x: 78, y: 62, isi: ["Menerima pesanan dari aplikasi, tanpa melihat seberapa ramai kafe.", "Pesanannya masuk ke dapur dan barista, bersamaan dengan pesanan dari kasir.", "Kalau semuanya diterima saat jam makan siang, pekerjaan menumpuk di barista."] },
    dapur: { t: "Dapur", x: 342, y: 62, isi: ["Menyiapkan bahan dan makanan.", "Menerima pesanan makanan dan memasok bahan ke barista.", "Bahan yang belum siap membuat barista ikut menunggu. Bahan yang disiapkan lebih awal membuat barista lebih lancar."] },
    kasir: { t: "Kasir", x: 78, y: 200, isi: ["Mencatat pesanan dan pembayaran pelanggan yang datang langsung.", "Melayani antrean, lalu meneruskan pesanan ke barista.", "Kasir tambahan membuat pesanan masuk lebih cepat, tetapi tidak membuat minuman selesai lebih cepat."] },
    barista: { t: "Barista", x: 342, y: 200, isi: ["Membuat minuman dari semua pesanan, baik daring maupun langsung.", "Bergantung pada bahan dari dapur dan pesanan dari kasir serta aplikasi. Hasilnya menentukan panjang antrean.", "Saat kewalahan, pesanan salah dan harus dibuat ulang, jadi pekerjaannya makin banyak."] },
    antre: { t: "Antrean pelanggan", x: 210, y: 338, isi: ["Tempat pelanggan menunggu pesanannya selesai.", "Pelanggan memesan di kasir, lalu menunggu minuman dari barista.", "Antrean panjang memunculkan keluhan. Bagian ini paling terlihat, padahal sebabnya ada di bagian lain."] }
  },
  garis: [
    { id: "a", dari: "daring", ke: "dapur", t: "pesanan makanan" }, { id: "b", dari: "daring", ke: "barista", t: "pesanan minuman" }, { id: "c", dari: "antre", ke: "kasir", t: "memesan", l: -14 },
    { id: "d", dari: "kasir", ke: "barista", t: "pesanan langsung" }, { id: "e", dari: "dapur", ke: "barista", t: "bahan" }, { id: "f", dari: "barista", ke: "antre", t: "pesanan selesai", m: [258, 262] },
    { id: "g", dari: "barista", ke: "barista", t: "dibuat ulang", jenis: "kuat" }, { id: "h", dari: "antre", ke: "daring", t: "pesanan dibatasi", jenis: "imbang", c: [186, 168], m: [172, 150] }
  ],
  legenda: [["", "hubungan"], ["kuat", "siklus penguat"], ["imbang", "siklus penyeimbang"]],
  tab: [
    { t: "Kenali bagiannya", jenis: "bagian", data: { daring: 1, tiket: 2, antre: 2 } },
    { t: "Jalankan jam ramai", jenis: "tahap", tahap: [
      { t: "Pagi, kafe masih tenang", x: "Pesanan daring, pesanan langsung, dan bahan dari dapur mengalir lancar. Barista menyelesaikan pesanan sebelum yang baru datang.", garis: ["b", "c", "d", "e", "f"], data: { jam: 600, daring: 1, tiket: 2, antre: 2 }, status: { daring: ["Sedikit", 0], dapur: ["Lancar", 0], kasir: ["Lancar", 0], barista: ["Lancar", 0], antre: ["Pendek", 0] } },
      { t: "Pukul 12.00, pesanan daring menumpuk", x: "Jam makan siang tiba. Semua pesanan daring diterima, jadi pesanan masuk ke dapur dan barista pada saat yang sama.", sorot: ["daring", "dapur", "barista"], garis: ["a", "b"], data: { jam: 720, daring: 6, tiket: 5, antre: 3, masak: 1 }, status: { daring: ["Menumpuk", 1], dapur: ["Sibuk", 1], kasir: ["Lancar", 0], barista: ["Mulai padat", 1], antre: ["Bertambah", 0] } },
      { t: "Barista kewalahan", x: "Pesanan dari dua arah bertemu di satu orang. Kasir tetap mencatat dengan cepat, tetapi minuman tidak ikut selesai lebih cepat.", sorot: ["daring", "kasir", "barista"], garis: ["b", "d"], data: { jam: 735, daring: 6, tiket: 7, antre: 4, sibuk: 1, masak: 1 }, status: { daring: ["Menumpuk", 1], dapur: ["Sibuk", 1], kasir: ["Tetap cepat", 0], barista: ["Kewalahan", 2], antre: ["Bertambah", 1] } },
      { t: "Pesanan salah, dibuat ulang", x: "Karena terburu-buru, ada pesanan yang salah dan harus dibuat ulang. Pekerjaan barista bertambah, lalu makin mudah salah. Akibat kembali memengaruhi sebabnya: ini siklus penguat (<i>reinforcing loop</i>).", sorot: ["barista"], garis: ["g"], data: { jam: 750, daring: 6, tiket: 7, salah: 4, cangkir: 1, antre: 5, sibuk: 1, masak: 1 }, status: { daring: ["Menumpuk", 1], dapur: ["Sibuk", 1], kasir: ["Tetap cepat", 0], barista: ["Kewalahan", 2], antre: ["Panjang", 1] } },
      { t: "Antrean makin panjang, keluhan muncul", x: "Pelanggan yang menunggu mulai mengeluh. Keluhan inilah yang pertama terlihat. Menurutmu, apa yang sebaiknya dilakukan Nanda?", sorot: ["antre", "barista"], garis: ["f", "g"], data: { jam: 765, daring: 6, tiket: 7, salah: 4, cangkir: 0, antre: 6, sibuk: 1, keluh: 1, masak: 1 }, status: { daring: ["Menumpuk", 1], barista: ["Kewalahan", 2], antre: ["Panjang, ada keluhan", 2] }, pilih: [
        { a: "Menambah satu kasir", t: "Kasir bertambah, antrean tetap panjang", x: "Ini solusi linear. Pesanan tercatat lebih cepat, tetapi semuanya tetap berakhir di barista yang sama. Gejalanya disentuh, akar masalahnya belum. Coba pilihan yang lain dan bandingkan.", sorot: ["kasir", "barista", "antre"], garis: ["c", "d", "g"], data: { jam: 780, daring: 6, tiket: 7, salah: 4, cangkir: 0, antre: 6, sibuk: 1, keluh: 1, kasir2: 1, masak: 1 }, status: { kasir: ["Lebih cepat", 3], barista: ["Tetap kewalahan", 2], antre: ["Tetap panjang", 2] } },
        { a: "Menyiapkan bahan lebih awal dan membatasi pesanan daring", t: "Barista lancar, keluhan turun", x: "Ini solusi holistik. Saat antrean panjang, pesanan daring dibatasi, jadi beban kembali seimbang (<i>balancing loop</i>). Bahan yang sudah siap memutus rangkaian pesanan salah. Keluhan turun tanpa menambah karyawan. Ingat, hasilnya bisa baru terlihat setelah beberapa waktu (<i>delay</i>).", sorot: ["daring", "dapur", "barista", "antre"], garis: ["e", "f", "h"], data: { jam: 780, daring: 2, batas: 1, tiket: 3, salah: 0, cangkir: 3, antre: 2, bahan: 1 }, status: { daring: ["Dibatasi", 3], dapur: ["Bahan siap", 3], barista: ["Lancar", 3], antre: ["Pendek", 3] } }
      ] }
    ] },
    { t: "Telusuri gunung es", jenis: "lapis", lapis: [
      { t: "Event", s: "yang terlihat", d: "Kejadian yang tampak di permukaan.", x: "Hari ini ada tiga keluhan pesanan terlambat. Lihat pelanggan yang menunggu di antrean.", sorot: ["antre"], garis: [], data: { jam: 765, daring: 6, tiket: 7, salah: 3, antre: 6, sibuk: 1, keluh: 1 }, status: { antre: ["Tiga keluhan", 2] } },
      { t: "Pattern", s: "yang berulang", d: "Pola atau tren yang terus berulang.", x: "Keluhan selalu muncul pukul 12.00–13.00, bersamaan dengan naiknya pesanan daring. Lihat jam di dinding.", sorot: ["daring", "antre"], garis: ["b", "f"], data: { jam: 720, daring: 6, tiket: 5, antre: 5, keluh: 1 }, status: { daring: ["Naik pukul 12.00", 1], antre: ["Panjang pukul 12.00", 1] } },
      { t: "Underlying Structure", s: "yang menyebabkan", d: "Sistem, aturan, atau prosedur yang membuat pola itu terjadi.", x: "Pesanan daring menumpuk, barista kewalahan, pesanan salah dan dibuat ulang, sehingga antrean makin panjang. Ikuti panahnya.", sorot: ["daring", "barista", "antre"], garis: ["b", "g", "f"], data: { jam: 750, daring: 6, tiket: 7, salah: 4, antre: 6, sibuk: 1 }, status: { daring: ["Menumpuk", 1], barista: ["Kewalahan", 2], antre: ["Makin panjang", 1] } },
      { t: "Mental Model", s: "yang diyakini", d: "Keyakinan atau nilai yang mendasari sistem itu.", x: "“Semua pesanan daring harus selalu diterima.” Selama keyakinan ini tidak ditinjau, layar pesanan akan terus penuh setiap jam makan siang.", sorot: ["daring"], garis: [], data: { jam: 750, daring: 6, tiket: 7, salah: 4, antre: 6, sibuk: 1 }, status: { daring: ["Selalu diterima", 2] } }
    ] }
  ]
},

"1-0": {
  adegan: "rapat", sesudah: 2, h: "Latih kepekaanmu di ruang rapat", ruang: "Ruang rapat 3D", peta: "Denah 2D",
  intro: "Senin pagi, tim toko membahas target minggu lalu yang belum tercapai. Kamu ikut mengamati. Kumpulkan petunjuk dulu, baru buat dugaan.",
  baris: ["Yang terlihat", "Yang terdengar", "Konteksnya", "Dugaan, bukan kepastian", "Pikirkan"],
  titik: {
    rani: { t: "Rani", x: 100, y: 66, isi: ["Berdiri di samping papan, menunjuk grafik penjualan.", "“Kita cepat saja, setengah jam lagi toko buka.” Bicaranya cepat.", "Rani baru dua minggu memimpin tim ini.", "Bisa jadi terburu-buru, cemas soal target, atau hanya ingin rapat selesai tepat waktu.", "Pertanyaan apa yang bisa kamu ajukan supaya tidak perlu menebak?"] },
    dimas: { t: "Dimas", x: 78, y: 206, isi: ["Bersandar dan menyilangkan tangan.", "“Terserah saja.” Nadanya datar, jawabannya pendek.", "Usul Dimas minggu lalu belum sempat dibahas.", "Bisa jadi kecewa, tidak setuju, lelah, atau sekadar kedinginan. Tangan bersilang saja tidak cukup untuk memastikan.", "Kalau kamu tidak tahu soal usul itu, apakah dugaanmu akan berbeda?"] },
    sari: { t: "Sari", x: 246, y: 336, isi: ["Menunduk menatap catatannya.", "“Eh, nggak apa-apa,” jawabnya pelan saat ditanya.", "Ini hari kedua Sari di tim.", "Bisa jadi gugup, sedang mencatat, atau belum memahami pembahasannya.", "Bagaimana cara memberi Sari ruang bicara tanpa membuatnya merasa disorot?"] },
    yoga: { t: "Yoga", x: 342, y: 206, isi: ["Condong ke depan dengan tangan terangkat.", "“Intinya stoknya telat, kan?” Suaranya lebih keras dari yang lain.", "Yoga yang mengurus stok minggu lalu.", "Bisa jadi antusias, merasa disalahkan, atau takut waktunya habis.", "Apa bedanya menanggapi Yoga sebagai orang yang marah dan sebagai orang yang khawatir?"] }
  },
  garis: [{ id: "a", dari: "rani", ke: "dimas", t: "bertanya", m: [56, 136] }, { id: "b", dari: "dimas", ke: "rani", t: "menjawab singkat", l: 46, m: [182, 136] }, { id: "c", dari: "yoga", ke: "rani", t: "menanggapi" }, { id: "d", dari: "yoga", ke: "sari", t: "memotong", jenis: "kuat" }, { id: "e", dari: "rani", ke: "sari", t: "bertanya", m: [200, 250] }],
  legenda: [["", "berbicara kepada"], ["kuat", "memotong pembicaraan"]],
  tab: [
    { t: "Amati orangnya", jenis: "bagian" },
    { t: "Baca suhu ruangan", jenis: "tahap", tahap: [
      { t: "Siapa yang banyak bicara?", x: "Yoga menanggapi hampir setiap kalimat Rani. Percakapan berputar di antara mereka berdua.", sorot: ["rani", "yoga"], garis: ["c"], status: { rani: ["Memimpin", 0], dimas: ["Diam", 0], sari: ["Diam", 0], yoga: ["Sering bicara", 1] } },
      { t: "Siapa yang belum kebagian?", x: "Dimas hanya menjawab satu kalimat. Sari belum menyampaikan pendapat sama sekali.", sorot: ["dimas", "sari"], garis: ["a", "b"], status: { rani: ["Memimpin", 0], dimas: ["Jawaban pendek", 1], sari: ["Belum bicara", 1], yoga: ["Sering bicara", 0] } },
      { t: "Apa yang terjadi saat Sari mulai bicara?", x: "“Sebenarnya kemarin...” Belum selesai, Yoga sudah menyambung. Sari kembali menunduk ke catatannya.", sorot: ["sari", "yoga"], garis: ["e", "d"], data: { sari: "tunduk", yoga: "tuduh" }, status: { rani: ["Bertanya ke Sari", 0], dimas: ["Diam", 0], sari: ["Kembali diam", 1], yoga: ["Memotong", 2] } },
      { t: "Bagaimana suhu ruangannya?", x: "Dua orang aktif, dua orang diam, dan waktunya sempit. Itu pola yang bisa kamu amati. Penyebabnya belum pasti sampai kamu bertanya.", garis: ["a", "b", "c", "d"], status: { rani: ["Aktif", 0], dimas: ["Diam", 1], sari: ["Diam", 1], yoga: ["Aktif", 0] } },
      { t: "Saat ada yang memberi ruang", x: "“Sari, tadi kamu mau cerita soal kemarin. Lanjutkan, ya. Dimas, setelah itu aku mau dengar usulmu yang minggu lalu.” Kepekaan membantumu memilih respons yang pas dan menurunkan ketegangan.", sorot: ["sari", "dimas"], garis: ["e", "a"], data: { sari: "terbuka", dimas: "dengar", yoga: "dengar", rani: "terbuka" }, status: { rani: ["Memberi ruang", 3], dimas: ["Ikut mendengarkan", 3], sari: ["Mulai bercerita", 3], yoga: ["Mendengarkan", 3] } }
    ] },
    { t: "Coba baca situasinya", jenis: "soal", soal: [
      { t: "Apa yang kamu amati?", x: "Perhatikan Dimas. Apa petunjuk yang benar-benar bisa kamu amati?", sorot: ["dimas"], c: [["Dimas bersandar, menyilangkan tangan, dan menjawab “Terserah saja” dengan nada datar.", 1, "Tepat. Ini yang terlihat dan terdengar, belum ditambah tafsiran."], ["Dimas marah kepada Rani.", 0, "Ini sudah tafsiran. Marah hanya salah satu kemungkinan, dan sikap tubuh saja tidak bisa memastikannya."], ["Dimas tidak peduli dengan tim.", 0, "Ini penilaian tentang orangnya. Coba kembali ke apa yang terlihat dan terdengar."]] },
      { t: "Apa dugaanmu?", x: "Sari menunduk sejak Yoga menyambung kalimatnya. Dugaan mana yang paling hati-hati?", sorot: ["sari", "yoga"], garis: ["d"], c: [["Sari pasti tersinggung.", 0, "Kata “pasti” terlalu jauh. Kamu belum tahu apa yang dirasakan Sari."], ["Sari mungkin ragu melanjutkan. Ini hari keduanya, jadi sebaiknya kutanyakan.", 1, "Tepat. Kamu memakai isyarat dan konteks, lalu menyiapkan cara untuk memastikannya."], ["Sari memang pendiam.", 0, "Satu kejadian belum cukup untuk menyimpulkan sifat seseorang."]] },
      { t: "Apa responsmu?", x: "Suasana mulai tegang dan waktu tinggal sedikit. Respons mana yang menggabungkan kesadaran diri dan kesadaran sosial?", garis: ["c", "d"], c: [["Diam saja supaya rapat cepat selesai.", 0, "Ketegangannya tidak hilang, dan dua orang tetap belum didengar."], ["“Yoga, kamu dari tadi motong orang terus!”", 0, "Ini membuat Yoga defensif di depan semua orang, jadi suasananya makin panas."], ["Menarik napas, lalu berkata, “Aku mau dengar Sari sampai selesai dulu, habis itu Yoga, ya.”", 1, "Tepat. Kamu mengatur dirimu dulu, lalu memberi ruang tanpa mempermalukan siapa pun."]] }
    ] }
  ]
},

"1-4": {
  adegan: "percakapan", sesudah: 2, h: "Latih percakapannya bersama Fajar", ruang: "Ruang kerja 3D", peta: "Peta langkah 2D",
  intro: "Situasinya mirip contoh Gita: tenggatnya besok dan bagian laporan rekanmu belum masuk. Kali ini kamu yang memilih kata-katanya.",
  titik: { kamu: { t: "Kamu" }, fajar: { t: "Fajar" } },
  /* peta 2D ruang ini berisi langkah berempati dari pelajaran, bukan orangnya */
  langkah: { p1: { t: "Active Listening", s: "Dengarkan", x: 210, y: 46 }, p2: { t: "Paraphrasing", s: "Ulangi", x: 210, y: 146 }, p3: { t: "Validasi emosi", s: "Akui", x: 210, y: 246 }, p4: { t: "Asertif, I-Message", s: "Sampaikan", x: 210, y: 346 } },
  garis: [], garisLangkah: [{ id: "x", dari: "p1", ke: "p2", t: "" }, { id: "y", dari: "p2", ke: "p3", t: "" }, { id: "z", dari: "p3", ke: "p4", t: "" }],
  tab: [{ t: "Sore hari, sehari sebelum tenggat", jenis: "cerita" }],
  /* bentuk kasus sama dengan GLD.SIM, jadi cabangnya dijalankan GLS.eng (js/04-sim-core.js). s dipakai untuk memilih akhir cerita dan
     menandai sesuai atau tidak; tidak ditampilkan sebagai nilai dan tidak masuk nilai akhir. p = prinsip, b = tanggapan Fajar, k = sikap [kamu, fajar]. */
  kasus: { id: "t3-empati", start: "n1", meters: [{ k: "percaya", t: "Rasa percaya" }], nodes: {
    n1: { langkah: "p1", x: "Sore hari, sehari sebelum tenggat. Fajar duduk menatap laptopnya. “Maaf, bagianku belum selesai.”", k: ["biasa", "tunduk"], c: [
      { t: "Meletakkan ponsel dan menghadap Fajar. “Kamu kelihatan capek akhir-akhir ini. Ada apa?”", s: 95, n: "n2", p: "Active Listening", b: "“Adikku dirawat di rumah sakit sejak Senin. Tiap malam aku yang jaga.”", k: ["dengar", "terbuka"], fb: "Kamu hadir sepenuhnya dan bertanya sebelum menyimpulkan. Fajar jadi berani menceritakan sebabnya." },
      { t: "“Kamu selalu telat! Gara-gara kamu kita bisa kena tegur.”", s: 15, n: "n2b", p: "Pesan “kamu” yang menuduh", b: "“Ya sudah, kerjakan saja sendiri!” Fajar memalingkan muka.", k: ["tuduh", "paling"], fb: "Kata “selalu” menyerang orangnya, bukan membahas masalahnya. Lawan bicara jadi membela diri dan sebabnya tidak pernah terungkap." },
      { t: "“Oh, ya sudah.” Lalu diam-diam mengerjakan bagian Fajar.", s: 40, n: "n2b", p: "Respons pasif", b: "“Eh... iya, makasih.” Fajar terlihat canggung.", k: ["tunduk", "tunduk"], fb: "Konfliknya terhindar sebentar, tetapi kamu menanggung semuanya dan tidak tahu apa yang sedang dialami Fajar." }] },
    n2: { langkah: "p2", x: "Fajar melanjutkan, “Pulang kerja aku langsung ke sana. Laporannya baru kubuka, terus ketiduran.”", k: ["dengar", "terbuka"], c: [
      { t: "“Jadi kamu kurang tidur karena menjaga adikmu, dan laporannya belum sempat kamu lanjutkan, ya?”", s: 95, n: "n3", p: "Paraphrasing", b: "“Iya, persis begitu.” Bahunya mulai turun.", k: ["dengar", "dengar"], fb: "Kamu merangkum ceritanya dengan kalimatmu sendiri. Fajar tahu kamu paham, dan kamu bisa memastikan tidak salah tangkap." },
      { t: "“Kasihan ya kamu.”", s: 58, n: "n3", p: "Simpati", b: "“Iya, nggak apa-apa kok,” kata Fajar, lalu diam.", k: ["biasa", "tunduk"], fb: "Niatnya baik, tetapi ini simpati: melihat dari sudut pandangmu sendiri. Fajar belum tahu apakah kamu memahami keadaannya." },
      { t: "“Harusnya kamu bilang dari Senin, dong.”", s: 30, n: "n3", p: "Menghakimi", b: "“Iya, salahku.” Fajar kembali menatap laptop.", k: ["tuduh", "tunduk"], fb: "Sarannya mungkin benar, tetapi datang terlalu cepat. Orang yang sedang kesulitan perlu didengar dulu." }] },
    n2b: { langkah: "p1", x: "Suasananya jadi kaku dan laporannya tetap belum selesai. Fajar masih duduk di sebelahmu. Kamu bisa memperbaikinya.", k: ["biasa", "paling"], c: [
      { t: "“Maaf, tadi aku belum menanyakan keadaanmu. Sebenarnya ada apa?”", s: 88, n: "n3", p: "Active Listening", b: "“Adikku dirawat sejak Senin. Aku yang jaga tiap malam, tapi belum sempat cerita.”", k: ["dengar", "terbuka"], fb: "Kamu mengakui kesalahanmu dan membuka ruang untuk mendengar. Percakapan yang kurang baik masih bisa diperbaiki." },
      { t: "“Pokoknya aku butuh bagianmu sekarang.”", s: 25, n: "n3", p: "Menuntut", b: "“Adikku lagi di rumah sakit. Aku nggak bisa sekarang.” Suaranya meninggi.", k: ["tuduh", "paling"], fb: "Kebutuhanmu jelas, tetapi disampaikan tanpa menghargai keadaannya. Sebabnya baru terungkap saat Fajar sudah tertekan." },
      { t: "“Aku lagi sibuk, nanti saja kita bahas.”", s: 35, n: "n3", p: "Menghindar", b: "“Sebentar. Adikku dirawat sejak Senin, makanya telat,” kata Fajar pelan.", k: ["biasa", "tunduk"], fb: "Menunda membuat masalahnya tetap ada. Untungnya Fajar tetap berusaha bercerita." }] },
    n3: { langkah: "p3", x: "“Aku takut semua orang menganggapku nggak bertanggung jawab,” kata Fajar.", k: ["dengar", "tunduk"], c: [
      { t: "“Wajar kamu khawatir. Menjaga adik sambil mengejar tenggat itu berat.”", s: 95, n: "n4", p: "Validasi emosi", b: "“Makasih, ya. Lega rasanya bisa cerita.”", k: ["terbuka", "dengar"], fb: "Kamu mengakui bahwa perasaannya nyata, tanpa harus setuju bahwa laporannya boleh telat." },
      { t: "“Ah, gitu doang. Nggak ada yang mikir begitu.”", s: 25, n: "n4", p: "Mengecilkan masalah", b: "“Ya... mungkin aku yang lebay.” Fajar menunduk lagi.", k: ["biasa", "tunduk"], fb: "Maksudnya menenangkan, tetapi terdengar seperti perasaannya tidak penting." },
      { t: "“Tenang, semua pasti beres.”", s: 58, n: "n4", p: "Menghibur terlalu cepat", b: "“Semoga, ya,” jawab Fajar ragu.", k: ["terbuka", "tunduk"], fb: "Hangat, tetapi melompati perasaannya dan menjanjikan hal yang belum pasti." }] },
    n4: { langkah: "p4", x: "Laporan tetap harus dikirim besok pagi. Bagaimana kamu menyampaikan kebutuhanmu?", k: ["dengar", "dengar"], c: [
      { t: "“Aku khawatir laporan kita telat besok. Bagian mana yang bisa kamu selesaikan sore ini, dan mana yang bisa kubantu?”", s: 96, n: null, set: ["sepakat"], p: "Asertif dengan I-Message", b: "“Grafiknya bisa kuselesaikan sebelum jam lima. Boleh minta tolong bagian penutupnya?”", k: ["terbuka", "terbuka"], fb: "Kamu memakai pesan “saya”, menyebut kebutuhanmu dengan jelas, dan tetap menghargai keadaan Fajar." },
      { t: "“Kamu harus selesaikan malam ini, titik.”", s: 25, n: null, p: "Agresif", b: "“Malam ini aku jaga lagi...” Fajar terdiam.", k: ["tuduh", "tunduk"], fb: "Kebutuhanmu tersampaikan, tetapi keadaan yang baru saja diceritakan Fajar diabaikan." },
      { t: "“Nggak usah dipikirkan, biar aku kerjakan semuanya.”", s: 45, n: null, p: "Pasif", b: "“Jangan, aku jadi makin nggak enak.”", k: ["biasa", "tunduk"], fb: "Berempati tidak berarti mengambil semua beban. Kebutuhanmu sendiri tidak tersampaikan." }] } },
    endings: [
      { id: "baik", w: { pita: [0] }, t: "Laporan selesai, hubungan tetap hangat", x: "Fajar merasa didengar, dan kalian membagi pekerjaan dengan jelas. Kamu berempati tanpa mengorbankan kebutuhanmu.", k: ["terbuka", "terbuka"] },
      { id: "cukup", w: { pita: [1, 2], f: "sepakat" }, t: "Laporan jalan, masih ada yang mengganjal", x: "Kalian menemukan jalan keluar, tetapi ada saat ketika Fajar merasa belum benar-benar dipahami. Lihat langkah yang bisa diperbaiki di bawah.", k: ["biasa", "dengar"] },
      { id: "terbagi", w: { f: "sepakat" }, t: "Pekerjaan terbagi, hubungan masih renggang", x: "Pembagian kerjanya sudah jelas, tetapi sepanjang percakapan Fajar belum banyak merasa didengar. Coba lagi dan mulai dengan mendengarkan.", k: ["biasa", "tunduk"] },
      { id: "buntu", w: { pita: [0, 1, 2] }, t: "Fajar mulai terbuka, laporannya belum jelas", x: "Kamu sudah berusaha memahami Fajar, tetapi pembagian kerjanya belum disepakati. Sampaikan kebutuhanmu dengan I-Message, lalu cari jalan keluarnya bersama.", k: ["biasa", "tunduk"] },
      { id: "renggang", t: "Laporan belum jelas, hubungan merenggang", x: "Belum ada kesepakatan soal laporan, dan percakapannya masih menyisakan jarak. Coba lagi, dengarkan dulu, lalu sampaikan kebutuhanmu.", k: ["tunduk", "paling"] }] }
}
};
