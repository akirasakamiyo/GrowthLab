(()=>{
const $=s=>document.querySelector(s),box=$("#chat"),fab=$("#chatfab"),cm=$("#cm"),inp=$("#cin"),cq=$("#cq");
/* 2026-10-20: asisten berjalan offline (jawaban dari materi & FAQ), tanpa layanan AI eksternal */
let hist=[],started=false,busy=false;
$("#chmode").lastChild.textContent=" Offline, jawaban diambil dari materi GrowthLab";
/* basis jawaban: diperbarui 2026-11-06 untuk seluruh fitur GrowthLab (materi berurutan, gamifikasi selalu aktif,
   nilai akhir tersembunyi sampai latihan lengkap, simulasi layar penuh, sertifikat, cadangan, offline/PWA, video promo).
   Setiap entri: k = kata kunci (dicocokkan sebagai potongan teks), t = jawaban, a = [label, tautan]. Entri dengan
   kecocokan terbanyak (panjang kata kunci) yang dipakai, jadi urutan tidak menentukan. */
const HASD=typeof GLD!=="undefined",NQ=HASD?GLD.QUIZ.length:0,NS=HASD?GLD.SIM.length:0,ND=HASD?GLD.DND.length:0;
const C=HASD?GLD.COURSE:{chapters:[]},NB=C.chapters.length,NL=C.chapters.reduce((n,c)=>n+c.l.length,0);
const SITU=window.GLS&&GLS.SITU||5,PASS=HASD?GLD.PASS_MCQ:70;
const KAT=HASD?GLD.KATEGORI.slice(0,-1).map(([t],i)=>GLS.score.katLabel(i)+" "+t).join(", ")+`, di bawah ${GLD.KATEGORI[GLD.KATEGORI.length-2][1]} ${GLD.KATEGORI[GLD.KATEGORI.length-1][0]}`:"";
const BAB=C.chapters.map((c,i)=>`Bab ${i+1} ${c.t}: ${c.l.map(l=>l.t).join(", ")}`).join(". ");
/* disusun saat pertanyaan pertama: konfigurasi gamifikasi (GLG.CFG) dimuat setelah skrip ini */
let KB=null;
const mkKB=()=>{const G=window.GLG&&GLG.CFG;
const LVL=G?G.tiers.map(([n,t])=>`${t} (mulai Level ${n})`).join(", "):"Pemula, Calon Kandidat, Siap Interview, dan Job Ready";
return[
 {k:["halo","hai","hello","selamat pagi","selamat siang","selamat sore","selamat malam","assalamualaikum"],t:"Halo! Aku Labi, asisten GrowthLab. Tanyakan apa saja soal materi, latihan, nilai, XP dan badge, sertifikat, atau cara memakai situs ini."},
 {k:["terima kasih","makasih","thanks","thx"],t:"Sama-sama! Semangat belajarnya. Kalau ada yang bingung lagi, tanya saja."},
 {k:["apa itu growthlab","growthlab itu","tentang growthlab","media apa","situs apa","web apa"],t:`GrowthLab adalah media pembelajaran interaktif berbasis website berjudul Self Development for Job Seeker, untuk siswa SMK kelas XII dan fresh graduate. Isinya ${NB} bab dan ${NL} pelajaran soft skill, latihan (kuis, drag & drop, simulasi kasus kerja), nilai akhir, dan gamifikasi. Gratis, tanpa akun, dan bisa dipakai offline.`,a:["Tentang GrowthLab","#/tentang"]},
 {k:["bab","materi","pelajaran apa","daftar pelajaran","topik","kurikulum","silabus","isi materi"],t:`Ada ${NB} bab dan ${NL} pelajaran. ${BAB}.`,a:["Buka materi","#/course"]},
 {k:["terkunci","gembok","kunci","tidak bisa dibuka","nggak bisa dibuka","gak bisa dibuka","tidak bisa diakses","berurutan","urut"],t:"Pelajaran dibuka berurutan. Pelajaran berikutnya terbuka setelah pelajaran sebelumnya kamu tandai selesai (tombol “Tandai selesai” di akhir pelajaran). Pelajaran yang masih terkunci ditandai ikon gembok di daftar pelajaran, peta konsep, dan katalog.",a:["Lanjut belajar","#/course"]},
 {k:["tandai selesai","selesai pelajaran","menyelesaikan pelajaran","centang"],t:"Baca pelajarannya sampai bawah, lalu tekan “Tandai selesai”. Pelajaran mendapat tanda centang, kamu dapat XP, dan pelajaran berikutnya terbuka."},
 {k:["isi pelajaran","dalam pelajaran","coba sendiri","aktivitas","cek cepat","catatan","jurnal","simulator"],t:"Setiap pelajaran berisi uraian, konsep penting, diagram, contoh kasus melamar kerja atau magang, aktivitas “Coba sendiri” (misalnya simulator segitiga kognitif, tangga 5 Whys, latihan napas, penyusun jawaban STAR), soal cek cepat, ringkasan, dan kolom catatan pribadi yang tersimpan otomatis.",a:["Buka pelajaran pertama","#/lesson/0-0"]},
 {k:["mulai dari mana","belajar dari mana","cara mulai","harus mulai","rekomendasi","bab mana dulu"],t:"Mulai dari Bab 1 Self-Management, pelajaran Recognise Your Strengths, lalu ikuti urutannya sampai Bab 3. Setelah itu kerjakan Latihan: kuis, drag & drop, dan simulasi.",a:["Mulai Bab 1","#/lesson/0-0"]},
 {k:["alur","urutan belajar","tahap","langkah"],t:"Alur belajar: Materi (3 bab, berurutan) → Latihan soal (kuis + drag & drop) → Simulasi kasus kerja → Nilai akhir.",a:["Ke Latihan","#/latihan"]},
 {k:["latihan","latihan apa","menu latihan"],t:`Menu Latihan berisi kuis pilihan ganda (${NQ} soal, bobot 30%), drag & drop (${ND} set), dan simulasi kasus kerja (${NS} skenario, bobot 70%). Nilai akhir muncul setelah ketiganya selesai.`,a:["Buka Latihan","#/latihan"]},
 {k:["kuis","quiz","pilihan ganda","soal kuis","quizizz"],t:`Kuis pilihan ganda bergaya Quizizz, tampil layar penuh, ada ${NQ} soal. Bisa dikerjakan per bab atau mode Gabungan; urutan soal dan pilihan diacak tiap percobaan. Batas lulusnya ${PASS}. Yang masuk nilai akhir hanya skor terbaik mode Gabungan. Di kuis per bab ada petunjuk bertahap, dan kalau skormu di bawah batas lulus kamu diberi saran pelajaran untuk diulang. Saat main, tekan 1–4 atau A–D untuk menjawab.`,a:["Buka kuis","#/latihan/kuis"]},
 {k:["drag","drop","seret","cocokkan","pasangkan","urutkan"],t:`Ada ${ND} set drag & drop, misalnya memasangkan jebakan pikiran, memilah stres dan burnout, serta fakta, opini, dan asumsi. Bisa dimainkan dengan mouse, sentuhan, atau keyboard. Skornya tidak dihitung ke nilai akhir, tetapi semua set harus dicek minimal sekali supaya nilai akhir terbuka.`,a:["Coba drag & drop","#/latihan/dnd"]},
 {k:["simulasi","skenario","kasus kerja","branching","bercabang","ending"],t:`Ada ${NS} simulasi kasus kerja: ditolak setelah wawancara (Self-Management & Resiliensi, 35%), kritik keras dari atasan saat magang (Kecerdasan Emosional & Komunikasi, 35%), dan tenggat proyek tim (Thinking Skill & Pemecahan Masalah, 30%). Setiap kasus punya ${SITU} situasi bercabang dan 4 kemungkinan akhir cerita. Ceritanya menyesuaikan caramu bermain: kalau kesulitan ada tokoh yang membantu, kalau sedang bagus tantangannya naik. Simulasi tampil layar penuh; tekan 1–4 untuk memilih, Spasi untuk mempercepat, dan tombol X untuk keluar. Pilihan terkunci setelah dipilih, tapi progresmu tersimpan kalau keluar di tengah.`,a:["Mulai simulasi","#/latihan/sim"]},
 {k:["layar penuh","fullscreen","full screen"],t:"Kuis dan simulasi tampil layar penuh supaya fokus. Tekan tombol X (atau Esc di kuis) untuk keluar; progres simulasi tetap tersimpan."},
 {k:["nilai akhir","hitung nilai","menghitung nilai","rumus","bobot","cara hitung","persen"],t:"Nilai Akhir = (Nilai Pilihan Ganda × 0,30) + (Nilai Simulasi × 0,70). Nilai pilihan ganda = benar ÷ jumlah soal × 100, diambil dari skor terbaik kuis Gabungan. Nilai simulasi = Aspek 1 × 0,35 + Aspek 2 × 0,35 + Aspek 3 × 0,30, dengan skor tiap aspek dari pilihan di jalur yang kamu ambil.",a:["Lihat nilai akhir","#/latihan"]},
 {k:["nilai akhir","muncul","terbuka","kapan nilai","syarat","tidak ada","ga ada","gak ada","nggak ada","hilang"],t:"Bagian Nilai akhir di menu Latihan baru muncul setelah tiga syarat selesai: kuis mode Gabungan, semua set drag & drop dicek minimal sekali, dan ketiga simulasi ditamatkan. Sebelum itu bagiannya memang disembunyikan.",a:["Buka Latihan","#/latihan"]},
 {k:["kategori","kelulusan","lulus","predikat","siap kerja","batas lulus"],t:`Kategori nilai akhir: ${KAT}. Batas lulus kuis pilihan ganda adalah ${PASS}; kalau belum lulus, kategori paling tinggi adalah Cukup Siap.`,a:["Buka Latihan","#/latihan"]},
 {k:["cetak","print","kartu hasil","rapor","pdf"],t:"Setelah nilai akhir terbuka, isi namamu di kartu Nilai akhir lalu tekan “Cetak kartu hasil” untuk mencetak atau menyimpannya sebagai PDF.",a:["Buka Latihan","#/latihan"]},
 {k:["sertifikat"],t:`Ada sertifikat penyelesaian berbentuk gambar PNG yang memuat profil kesiapan kerjamu. Sertifikat terbuka setelah semua ${NL} pelajaran selesai; unduh lewat panel Perjalanan Karier (klik level/XP di navbar). Sertifikat ini umpan balik belajar mandiri, bukan sertifikat resmi.`},
 {k:["xp","poin","experience","dapat xp"],t:G?`XP didapat dari penguasaan materi: pelajaran selesai +${G.xp.lesson.xp}, kuis per bab sampai +${G.xp.quiz.bab} dan Gabungan sampai +${G.xp.quiz.all} (bonus +${G.xp.quiz.perfect} kalau skor 100), drag & drop sampai +${G.xp.dnd.base} (+${G.xp.dnd.perfect} kalau semua benar), simulasi sampai +${G.xp.sim.base} (+${G.xp.sim.bonus} kalau skor ≥ ${G.xp.sim.bonusAt}). Mengulang latihan hanya menambah XP kalau skornya naik. Badge dan quest juga memberi XP.`:"XP didapat dari menyelesaikan pelajaran dan latihan."},
 {k:["level","naik level","tingkat"],t:G?`Level naik seiring XP (Level 2 di 55 XP, Level 3 di 156, Level 5 di 440, Level 7 di 808). Sebutan levelnya bertema karier: ${LVL}. Lihat posisimu di panel Perjalanan Karier dengan mengklik level/XP di navbar.`:`Sebutan level: ${LVL}.`},
 {k:["badge","lencana","medali","koleksi"],t:G?`Ada ${G.badges.length} badge: ${G.badges.map(b=>`${b.name} (${b.req.charAt(0).toLowerCase()+b.req.slice(1)})`).join("; ")}. Lihat koleksinya di panel Perjalanan Karier.`:"Badge didapat dari menuntaskan bab dan latihan."},
 {k:["streak","beruntun","hari libur","target mingguan","freeze"],t:G?`Streak dihitung per minggu (Senin–Minggu): targetnya belajar di ${G.streak.target} hari berbeda dalam seminggu. Setiap ${G.streak.earnEvery} minggu target tercapai kamu dapat 1 hari libur (maks ${G.streak.maxFreeze}); minggu yang terlewat otomatis memakai hari libur supaya streak tidak putus.`:"Streak dihitung per minggu."},
 {k:["quest","misi","tantangan mingguan"],t:G?`Setiap Senin ada ${G.quest.pick} quest mingguan baru, misalnya ${G.quest.goals.map(g=>g.t.toLowerCase()).join(", ")}. Selesaikan semuanya untuk +${G.quest.xp} XP. Tidak ada hukuman kalau tidak selesai.`:"Ada quest mingguan."},
 {k:["gamifikasi","perjalanan karier","panel progres","progres kamu","mematikan gamifikasi","matikan gamifikasi"],t:"Gamifikasi selalu aktif: XP, level karier, 12 badge, streak mingguan, quest mingguan, profil kesiapan kerja (3 soft skill), dan sertifikat. Tidak ada leaderboard, jadi yang dibandingkan hanya progresmu sendiri. Buka panelnya dengan mengklik level/XP atau “Progres kamu” di navbar."},
 {k:["profil kesiapan","radar","skill map","kesiapan kerja"],t:"Profil kesiapan kerja menampilkan skor 0–100 untuk Self-Management, Emotional Intelligence, dan Thinking Skill. Skornya gabungan pelajaran bab yang selesai (20%), skor kuis bab terbaik (40%), dan skor simulasi terbaik (40%). Lihat di panel Perjalanan Karier."},
 {k:["progres","tersimpan","simpan","hilang","ganti perangkat","ganti hp","ganti laptop","localstorage"],t:"Progres pelajaran, latihan, dan XP tersimpan otomatis di browser yang kamu pakai. Datanya hilang kalau data browser dihapus atau kamu ganti perangkat. Supaya aman, unduh cadangan (file JSON) di Pengaturan, bagian Data dan cadangan, lalu pulihkan di perangkat baru.",a:["Cara pindah perangkat","#/petunjuk/cadangan"]},
 {k:["cadangan","backup","pulihkan","restore","impor","ekspor"],t:"Buka Pengaturan, bagian Data dan cadangan. Di sana kamu bisa mengunduh progres, nilai, XP, dan catatan sebagai file JSON, lalu memulihkannya di browser atau perangkat lain. Isi file diperiksa dan ditampilkan dulu sebelum progresmu diganti.",a:["Langkah lengkapnya","#/petunjuk/cadangan"]},
 {k:["pengaturan","setting","tema gelap","dark mode","mode gelap","ukuran teks","huruf besar","kontras","volume","ganti nama","ubah nama","reset progres"],t:"Buka menu Pengaturan (ikon gerigi di sidebar). Di sana kamu bisa mengganti nama untuk sapaan Beranda dan sertifikat, memilih tema terang, gelap, atau ikuti perangkat, memperbesar teks, mengatur gerakan, memilih mode warna (buta warna atau kontras tinggi), mengatur volume dan video otomatis, serta mereset progres belajar (nama dan pengaturan tidak ikut terhapus)."},
 {k:["reset","hapus skor","hapus nilai","mulai ulang","ulang dari awal"],t:"Hasil latihan bisa dihapus lewat tombol di kartu Nilai akhir (menu Latihan). Untuk mengulang semuanya dari nol, buka Pengaturan: pilih Reset progres (nama dan pengaturan tetap ada) atau Hapus semua data. Unduh cadangan dulu kalau masih ingin menyimpannya."},
 {k:["log","data penelitian","csv","json","catatan aktivitas"],t:"Catatan aktivitas belajar (pelajaran, kuis, drag & drop, simulasi) tersimpan hanya di browser dan bisa diunduh sebagai JSON atau CSV dari panel Perjalanan Karier untuk keperluan penelitian. Tidak ada data yang dikirim ke pihak lain."},
 {k:["offline","tanpa internet","pasang aplikasi","pasang growthlab","sebagai aplikasi","jadi aplikasi","install","pwa","layar utama","unduh","download"],t:"GrowthLab bisa dipasang sebagai aplikasi (PWA). Di Chrome atau Edge: buka Pengaturan, bagian Tentang GrowthLab, lalu tekan Pasang. Di iPhone atau iPad: buka di Safari, ketuk Bagikan, lalu Tambah ke Layar Utama. Setelah dibuka sekali dengan internet, materi dan latihan tetap jalan tanpa internet. Video tetap butuh internet."},
 {k:["video","promo","suara video","bunyi"],t:"Di beranda ada video promo 60 detik, di halaman Ringkasan kursus ada video pengenalan materi 30 detik, di halaman Latihan ada video 30 detik tentang kuis, drag & drop, simulasi, dan nilai akhir, dan di Pusat bantuan ada video tutorial 1 menit. Semuanya berputar otomatis tanpa suara. Tombol di bawah video mengatur putar atau jeda, suara, kecepatan, dan versi teksnya."},
 {k:["musik","suara","sound","audio","bisu","mute"],t:"Kuis dan simulasi punya tombol musik dan efek suara di pojok atas layar; tekan untuk menyalakan atau mematikannya."},
 {k:["peta konsep","peta","mind map","konsep map"],t:"Peta konsep menampilkan seluruh isi materi: 3 bab dan 15 pelajaran. Arahkan kursor ke simpul untuk melihat pratinjau, klik untuk membukanya. Simpul bercentang sudah selesai, simpul bergembok belum terbuka.",a:["Buka peta konsep","#/peta"]},
 {k:["referensi","sumber materi","pustaka","daftar pustaka","rujukan","sumbernya dari mana"],t:`Semua rujukan ada di halaman Referensi: ${GLD.REF.length} rujukan materi (satu per pelajaran, dari buku, jurnal, dan artikel MySkill), sumber kasus simulasi, dan dokumen rancangan tim (GBIM dan Jabaran Materi).`,a:["Buka referensi","#/referensi"]},
 {k:["glosarium","istilah","kamus"],t:"Glosarium berisi arti istilah asing di materi, misalnya burnout, growth mindset, atau STAR, lengkap dengan tautan ke pelajarannya. Kamu juga bisa langsung tanya aku, misalnya “apa itu burnout?”.",a:["Buka glosarium","#/glosarium"]},
 {k:["tujuan","kompetensi","indikator","gbim","capaian"],t:"Tujuan belajar GrowthLab dirangkum jadi satu tujuan ABCD yang mencakup ketiga bab (Self-Management, Emotional Intelligence, Thinking Skill), diturunkan dari GBIM. Tujuan itu dan tujuan tiap pelajaran ada di halaman Tujuan. Status pencapaiannya ada di halaman Progres.",a:["Tujuan pembelajaran","#/tujuan"]},
 {k:["petunjuk","panduan","cara pakai","cara memakai","cara menggunakan","bagaimana memakai","bagaimana menggunakan","navigasi","menu","tutorial","tur","panduan interaktif"],t:"Mau ditunjukkan langsung? Buka Pengaturan, bagian Tentang GrowthLab, lalu tekan Buka panduan. Navbar berisi Materi, Latihan, dan Panduan (petunjuk, peta konsep, glosarium, referensi, FAQ). Pilih bab di Materi, baca pelajaran berurutan, tekan Tandai selesai, lalu kerjakan Latihan. Di laptop, menu ada di sidebar kiri; di HP, tombol Menu membukanya. Tombol bulat di kiri bawah untuk menggulir, dan tombol Bingung? Tanya untuk bertanya padaku.",a:["Petunjuk penggunaan","#/petunjuk"]},
 {k:["hp","handphone","ponsel","tablet","mobile","layar kecil"],t:"GrowthLab menyesuaikan HP, tablet, dan laptop. Drag & drop bisa dimainkan dengan sentuhan, dan navigasi ada di tombol Menu."},
 {k:["harga","biaya","bayar","berbayar","gratis","pembayaran"],t:"GrowthLab gratis untuk pembelajaran dan tidak memerlukan akun."},
 {k:["akun","login","masuk","daftar","register","sign in"],t:"Tidak perlu akun. GrowthLab berjalan langsung di browser dan semua progres tersimpan di perangkatmu."},
 {k:["tanya ai","asisten","chatbot","kamu siapa","kamu ai","labi","maskot"],t:"Aku Labi, maskot sekaligus asisten offline GrowthLab. Badanku labu Erlenmeyer dengan tunas di kepala, sama seperti logo GrowthLab. Jawabanku diambil dari materi, glosarium, dan panduan situs ini, jadi aku tidak memakai layanan AI di internet."},
 {k:["pembuat","kelompok","siapa yang membuat","dibuat oleh","yang bikin","siapa yang buat","dibuat siapa","dibikin siapa","nim","tim"],t:"GrowthLab dibuat oleh Rifa Haqi Putra Wibowo (NIM 1101624089) dan Thumpal Alvin (NIM 1101624069), Kelompok 8, Prodi Teknologi Pendidikan FIP UNJ, sebagai tugas mata kuliah Pengembangan Multimedia Pendidikan. Materinya merujuk pada buku, jurnal, dan artikel soft skill yang daftarnya ada di halaman Referensi.",a:["Tentang GrowthLab","#/tentang"]},
 {k:["kontak","hubungi","admin","email","saran","kritik untuk"],t:"Kamu bisa menulis pesan lewat halaman Kontak (prototipe: pesan belum dikirim ke mana pun).",a:["Buka Kontak","#/kontak"]},
 {k:["tombol cari","kotak cari","fitur cari","pencarian","mencari pelajaran","mencari materi","mencari istilah","cari materi","cari pelajaran","cari istilah"],t:"Tekan tombol Cari di sidebar (di HP: ikon kaca pembesar di bar atas), atau tombol / di keyboard. Kamu bisa mencari pelajaran, subbab, istilah, latihan, dan bantuan."},
 {k:["faq","pertanyaan umum","bantuan","help","masalah","error","gagal dimuat"],t:"Langkah pemakaian dan cara mengatasi masalah ada di Pusat bantuan. Pertanyaan yang sering muncul ada di halaman FAQ.",a:["Buka Pusat bantuan","#/petunjuk"]}]};
const norm=s=>" "+s.toLowerCase().replace(/[^a-z0-9à-ÿ&\s-]/g," ").replace(/\s+/g," ")+" ";
/* glosarium: "apa itu burnout?" → definisi + tautan ke pelajarannya */
const glosKB=q=>{if(!HASD||!GLD.GLOS)return null;let best=null;
 for(const {t:term,a:def,b,l} of GLD.GLOS){const t=term.toLowerCase();if(q.includes(t)&&(!best||t.length>best[0].length))best=[t,term,def,b,l]}
 if(!best)return null;const [,term,def,b,l]=best,les=C.chapters[b]&&C.chapters[b].l[l];
 return{t:`${term}: ${def}${les?` Dibahas di Bab ${b+1}, pelajaran “${les.t}”.`:""}`,a:les?["Buka pelajaran",`#/lesson/${b}-${l}`]:["Buka glosarium","#/glosarium"],w:best[0].length+(/apa itu|arti|maksud|definisi|pengertian/.test(q)?20:4)}};
/* per pelajaran: dicocokkan dengan judul dan kata kunci di data materi */
const lesKB=q=>{let best=null;C.chapters.forEach((c,i)=>c.l.forEach((l,j)=>{const keys=[l.t.toLowerCase(),...(l.kw||[])];
 const w=keys.filter(k=>k&&q.includes(k)).reduce((a,k)=>a+k.length,0);
 if(w&&(!best||w>best.w)){const lock=window.GLK&&GLK.locked(i,j);
  best={t:`Itu dibahas di Bab ${i+1} (${c.t}), pelajaran “${l.t}”. Intinya: ${l.poin}${lock?" Pelajaran ini masih terkunci; selesaikan dulu pelajaran sebelumnya.":""}`,a:["Buka pelajaran","#/lesson/"+i+"-"+j],w:w+6,les:[i,j]}}}));return best};
/* 2026-12-16: pencarian teks penuh (offline) supaya Labi bisa menjawab pertanyaan apa pun tentang isi GrowthLab.
   Semua uraian pelajaran (pengantar, tiap bagian, konsep, contoh, poin utama), penjelasan soal kuis, FAQ, dan glosarium
   dipecah jadi potongan, lalu diberi skor BM25 dengan kata dasar bahasa Indonesia sederhana. Jawaban = kalimat paling
   relevan dari potongan terbaik, plus tautan ke sumbernya. */
const STOP=new Set("yang dan di ke dari ini itu untuk dengan pada adalah ada atau juga dalam akan bisa tidak sudah saya aku kamu kita kami mereka dia ia apa apakah bagaimana gimana kenapa mengapa siapa kapan dimana mana berapa jadi kalau kalo jika agar supaya karena oleh sebagai seperti lebih paling sangat tapi tetapi namun lalu kemudian saat ketika setelah sebelum bila maka pun lah kah dong sih nih deh ya yg gak ga nggak tak belum masih harus perlu boleh mau ingin tolong jelaskan jelasin sebutkan maksud arti pengertian tentang soal hal cara buat bikin the a an of to is are and or what how why in on for".split(" "));
const stem=w=>{if(w.length<5)return w;w=w.replace(/(lah|kah|tah|pun)$/,"").replace(/(nya|ku|mu)$/,"");
 for(const p of ["meng","meny","mem","men","me","peng","peny","pem","pen","per","pe","ber","be","ter","di","ke","se"])if(w.startsWith(p)&&w.length-p.length>=4){w=w.slice(p.length);break}
 w=w.replace(/(kan|an|i)$/,m=>w.length-m.length>=4?"":m);return w};
/* padanan kata yang sering dipakai pengguna tetapi berbeda dengan istilah di materi */
const SYN={interview:"wawancara",gugup:"cemas",nervous:"cemas",grogi:"cemas",anxiety:"cemas",panik:"cemas",stress:"stres",capek:"lelah",cape:"lelah",lelah:"lelah",kerjaan:"kerja",pekerjaan:"kerja",bos:"atasan",boss:"atasan",feedback:"umpan",gagal:"gagal",marah:"emosi",sedih:"emosi",bahagia:"bahagia",senang:"bahagia",ide:"ide",kreatif:"kreatif",empati:"empati",cv:"cv",lamaran:"lamar",melamar:"lamar"};
const toks0=s=>(s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g,"").match(/[a-z0-9]+(?:\.[a-z0-9]+)*/g)||[]).filter(w=>w.length>1&&!STOP.has(w));
const toks=s=>toks0(s).map(w=>stem(SYN[w]||w));
const plain=h=>String(h||"").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
let IDX=null;
const mkIdx=()=>{const D=[];const push=(text,src,a,lock,boost)=>{text=plain(text);if(text.length>20)D.push({text,src,a,lock,b:boost||1})};
 C.chapters.forEach((c,i)=>c.l.forEach((l,j)=>{const a=["Buka pelajaran",`#/lesson/${i}-${j}`],lk=[i,j],nm=`pelajaran “${l.t}” (Bab ${i+1})`;
  push(plain(l.judul)+". "+l.poin,nm,a,lk,1.2);push(l.intro,nm,a,lk);
  (l.bagian||[]).forEach(g=>push(plain(g.h)+". "+g.isi,nm+", bagian “"+plain(g.h)+"”",a,lk));
  l.konsep&&push(l.konsep.isi,nm,a,lk,1.1);l.contoh&&push(l.contoh.isi,nm+", contoh kasus",a,lk)}));
 if(HASD){GLD.QUIZ.forEach(x=>{const ok=x.o[x.a],les=C.chapters[x.b]&&C.chapters[x.b].l[x.l];push(`${x.q} Jawaban yang tepat: ${ok}. ${x.e||""}`,les?`pembahasan soal tentang “${les.t}”`:"pembahasan soal kuis",les?["Buka pelajaran",`#/lesson/${x.b}-${x.l}`]:["Ke Latihan","#/latihan"],les?[x.b,x.l]:null,.8)});
  (GLD.GLOS||[]).forEach(g=>{const les=C.chapters[g.b]&&C.chapters[g.b].l[g.l];push(`${g.t}: ${g.a}`,"glosarium",les?["Buka pelajaran",`#/lesson/${g.b}-${g.l}`]:["Buka glosarium","#/glosarium"],les?[g.b,g.l]:null,1.2)})}
 try{if(typeof FAQ!=="undefined")FAQ.forEach(([qq,aa])=>push(`${qq} ${aa}`,"FAQ",["Buka FAQ","#/faq"],null,1.1))}catch(_){}
 const df=new Map();let tl=0;D.forEach(d=>{d.tk=toks(d.text);tl+=d.tk.length;d.tf=new Map();d.tk.forEach(t=>d.tf.set(t,(d.tf.get(t)||0)+1));d.tf.forEach((_,t)=>df.set(t,(df.get(t)||0)+1))});
 return{D,df,avg:tl/Math.max(1,D.length),N:D.length}};
const search=raw=>{IDX=IDX||mkIdx();const{D,df,avg,N}=IDX,qa=[...new Set(toks(raw))],qt=qa.filter(t=>df.has(t));if(!qt.length)return null;
 const idf=t=>Math.log(1+(N-df.get(t)+.5)/(df.get(t)+.5));let best=null;
 for(const d of D){let sc=0,hit=0;for(const t of qt){const f=d.tf.get(t);if(!f)continue;hit++;sc+=idf(t)*f*2.2/(f+1.2*(.25+.75*d.tk.length/avg))}
  sc*=d.b*(1+.35*(hit-1));if(sc>0&&(!best||sc>best.sc))best={d,sc,hit}}
 if(!best)return null;
 /* kalimat paling relevan dari potongan terbaik (maksimal dua kalimat berurutan) */
 /* dipecah hanya di akhir kalimat yang diikuti huruf besar, jadi “Mengapa?” di tengah kalimat tidak memotong */
 const ss=best.d.text.split(/(?<=[.!?]["”’)]?)\s+(?=[A-Z“"(])/).filter(x=>x.trim());let bi=0,bs=-1;ss.forEach((x,i)=>{const tk=new Set(toks(x));const v=qt.reduce((a,t)=>a+(tk.has(t)?idf(t):0),0);if(v>bs){bs=v;bi=i}});
 /* kalimat pendek seperti judul bagian dilewati bila ada kalimat lain yang sama relevannya */
 ss.forEach((x,i)=>{if(x.trim().length>=50&&ss[bi].trim().length<50){const tk=new Set(toks(x));const v=qt.reduce((a,t)=>a+(tk.has(t)?idf(t):0),0);if(v>=bs*.7){bs=v;bi=i}}});
 let ans=ss[bi].trim();if(ans.length<140&&ss[bi+1])ans+=" "+ss[bi+1].trim();if(ans.length>420)ans=ans.slice(0,410).replace(/\s+\S*$/,"")+"…";
 return{...best,ans,qn:qa.length}};
const fromSearch=(raw,r)=>{const lock=r.d.lock&&window.GLK&&GLK.locked(r.d.lock[0],r.d.lock[1]);
 return{t:`Menurut ${r.d.src}: ${r.ans}${lock?" (Pelajaran ini masih terkunci; selesaikan dulu pelajaran sebelumnya.)":""}`,a:r.d.a}};
const local=raw=>{const q=norm(raw);let best=null;KB=KB||mkKB();
 for(const e of KB){const w=e.k.filter(k=>q.includes(k)).reduce((a,k)=>a+k.length,0);if(w&&(!best||w>best.w))best={t:e.t,a:e.a,w}}
 /* pertanyaan materi yang spesifik (pelajaran/istilah) mengalahkan jawaban umum */
 for(const x of [lesKB(q),glosKB(q)])if(x&&(!best||x.w>best.w))best=x;
 /* jawaban umum dengan kata kunci lemah (satu kata pendek seperti "bab" atau "materi") kalah dari hasil pencarian isi */
 const r0=search(raw),r=r0&&(r0.hit>=2||r0.qn<=1||r0.hit/r0.qn>=.6)?r0:null; /* hasil yang hanya cocok satu kata dari banyak kata dianggap tidak relevan */
 /* pelajarannya sudah ketemu lewat kata kunci: tambahkan kalimat paling relevan dari pelajaran itu supaya jawabannya spesifik */
 if(best&&best.les&&r&&r.d.lock&&r.d.lock[0]===best.les[0]&&r.d.lock[1]===best.les[1]&&r.hit>=2){const [i,j]=best.les,c=C.chapters[i],lock=window.GLK&&GLK.locked(i,j);
  return{t:`Dibahas di Bab ${i+1} (${c.t}), pelajaran “${c.l[j].t}”. ${r.ans}${lock?" (Pelajaran ini masih terkunci; selesaikan dulu pelajaran sebelumnya.)":""}`,a:best.a}}
 if(r&&(!best||(best.w<10&&r.hit>=2)||(best.w<6&&r.sc>3)))return fromSearch(raw,r);
 if(best)return best;
 if(r)return fromSearch(raw,r);
 return{t:"Hmm, aku belum menemukan jawabannya di materi GrowthLab. Coba pakai kata lain, atau tanyakan istilah, pelajaran, latihan, nilai akhir, XP, sertifikat, atau cara memakai GrowthLab.",a:["Buka FAQ","#/faq"]}};
function add(role,o){const d=document.createElement("div");d.className="cb "+role;const t=document.createElement("span");t.textContent=o.t;d.append(t);
 if(o.a){const a=document.createElement("a");a.className="btn";a.href=o.a[1];a.textContent=o.a[0];a.onclick=()=>{if(innerWidth<=520)setOpen(false)};d.append(document.createElement("br"),a)}
 cm.append(d);cm.scrollTop=cm.scrollHeight;return d}
function typing(){const d=document.createElement("div");d.className="cb bot typing";d.setAttribute("aria-label","Sedang mengetik");d.innerHTML="<i></i><i></i><i></i>";cm.append(d);cm.scrollTop=cm.scrollHeight;return d}
async function ask(text){
 if(busy||!text.trim())return;busy=true;add("me",{t:text});hist.push({role:"user",content:text});inp.value="";cq.hidden=true;
 const ty=typing();let out;
 try{
  await new Promise(r=>setTimeout(r,550+Math.random()*400));out=local(text)
 }catch(e){out={t:"Maaf, ada kendala saat mencari jawaban. Coba tanyakan dengan kata lain."}}
 ty.remove();add("bot",out);hist.push({role:"assistant",content:out.t});busy=false;
 try{sessionStorage.setItem("gl-chat",JSON.stringify(hist.slice(-20)))}catch(e){}}
function setOpen(o){box.classList.toggle("open",o);box.setAttribute("aria-hidden",!o);fab.setAttribute("aria-expanded",o);
 if(o){if(!started){started=true;add("bot",{t:"Halo! Aku Labi, asisten GrowthLab. Tanyakan apa saja soal materi dan istilahnya, latihan, nilai akhir, XP dan badge, sertifikat, atau cara memakai situs ini."});
  ["Ada bab apa saja?","Kenapa pelajaran terkunci?","Cara menghitung nilai","Cara dapat XP","Apa itu burnout?","Kapan nilai akhir muncul?"].forEach(q=>{const b=document.createElement("button");b.type="button";b.className="chip";b.textContent=q;b.onclick=()=>ask(q);cq.append(b)})}
  setTimeout(()=>inp.focus(),200)}else fab.focus()}
fab.onclick=()=>setOpen(!box.classList.contains("open"));$("#chx").onclick=()=>setOpen(false);
$("#cform").onsubmit=e=>{e.preventDefault();ask(inp.value)};
addEventListener("keydown",e=>{if(e.key==="Escape"&&box.classList.contains("open")&&$("#auth").hidden)setOpen(false)});
})();
