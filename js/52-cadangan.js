/* ==================================================================
   DATA, CADANGAN, DAN PEMULIHAN (2026-12-24)
   INV adalah daftar lengkap data yang ditulis GrowthLab ke localStorage. Data baru wajib didaftarkan di sini
   (tests/t-data.js membandingkannya dengan isi localStorage sesudah situs dipakai).

   FORMAT FILE CADANGAN: {format:"growthlab-progres", version, exported, schemaVersion, data:{kunci: nilai}}
     version 1 (sampai Des 2026): tanpa gl-uji dan gl-capai. version 2: ditambah keduanya.
     Naikkan VERSI dan tambahkan entri KUNCI bila isi file berubah. File dengan versi lebih baru dari ini ditolak.
   PEMULIHAN: diperiksa dulu seluruhnya, ditampilkan, dikonfirmasi, lalu ditulis. Kalau satu kunci gagal ditulis, semuanya dikembalikan.
     Data sebelum pemulihan disimpan di "gl-pulih" selama 7 hari supaya pemulihan bisa dibatalkan.
   ================================================================== */
window.GLDATA = (() => {
  const obj = x => !!x && typeof x === "object" && !Array.isArray(x), FORMAT = "growthlab-progres", VERSI = 2, HARI = 864e5;
  /* [kunci, nama, isi, kelompok]; kelompok: belajar = ikut cadangan dan reset, profil = ikut cadangan, tampilan dan sistem = tidak ikut */
  const INV = [
    ["mer-done", "Pelajaran selesai", "Daftar pelajaran yang kamu tandai selesai", "belajar"],
    ["gl-latihan", "Hasil latihan", "Skor kuis, drag & drop, simulasi, dan simulasi yang sedang berjalan", "belajar"],
    ["gl-uji", "Uji pemahaman", "Hasil uji pemahaman di akhir pelajaran", "belajar"],
    ["gl-capai", "Capaian tujuan", "Hasil kuis per tujuan dan pelajaran yang terakhir dibuka", "belajar"],
    ["gl-gami", "XP dan lencana", "XP, level, lencana, streak, dan misi", "belajar"],
    ["gl-badge", "Penanda lencana bab", "Supaya lencana bab tidak dirayakan dua kali", "belajar"],
    ["gl-ui", "Nama dan catatan", "Nama panggilan, catatan pribadi, dan jawaban di pelajaran", "profil"],
    ["gl-log", "Catatan aktivitas", "Waktu belajar dan latihan, bisa diunduh untuk penelitian", "profil"],
    ["gl-ord", "Versi urutan bab", "Penanda teknis urutan pelajaran", "profil"],
    ["gl-pref", "Pengaturan", "Tema, warna, ukuran teks, gerakan, dan suara", "tampilan"],
    ["gl-sfx", "Suara latihan", "Efek suara dan musik latihan", "tampilan"],
    ["gl-sb-lebar", "Lebar sidebar", "Sidebar lebar atau ringkas", "tampilan"],
    ["gl-sb-min2", "Lebar sidebar (versi lama)", "Pilihan sidebar sebelum tampilan Dunia Pixel", "tampilan"],
    ["gl-sb-grup", "Menu yang dibuka", "Grup menu yang terakhir dibuka", "tampilan"],
    ["gl-tur", "Status panduan", "Panduan interaktif sudah dilihat atau belum", "sistem"],
    ["gl-petunjuk", "Status petunjuk", "Petunjuk langkah yang sudah dilihat atau dimatikan", "sistem"],
    ["gl-cadang", "Tanggal cadangan", "Kapan terakhir kali kamu mengunduh cadangan", "sistem"],
    ["gl-pulih", "Data sebelum pemulihan", "Disimpan 7 hari supaya pemulihan bisa dibatalkan", "sistem"],
    ["gl-rusak", "Data yang disisihkan", "Data yang tidak bisa dibaca, menunggu keputusanmu", "sistem"]];
  const BELAJAR = INV.filter(x => x[3] === "belajar").map(x => x[0]);
  const V1 = ["mer-done", "gl-latihan", "gl-ui", "gl-badge", "gl-ord", "gl-gami", "gl-log"], KUNCI = { 1: V1, 2: [...V1, "gl-uji", "gl-capai"] };
  const NAMA = Object.fromEntries(INV.map(x => [x[0], x[1]]));
  const mentah = k => { try { return localStorage.getItem(k) } catch (e) { return null } }, baca = k => { try { return JSON.parse(mentah(k)) } catch (e) { return null } };

  /* ---------- pemeriksaan isi: true = boleh dipakai ---------- */
  const PEL = () => GLD.COURSE.chapters.flatMap((c, i) => c.l.map((_, j) => i + "-" + j)), aman = s => typeof s === "string" && s.length < 200 && !/[<>]/.test(s);
  const nilai = x => x == null || (Number.isFinite(x) && x >= 0 && x <= 100);
  const CEK = {
    "mer-done": v => Array.isArray(v) && v.every(k => PEL().includes(k)),
    "gl-latihan": v => obj(v) && (v.v == null || v.v <= 2) && ["kuis", "dnd", "sim"].every(k => v[k] == null || obj(v[k])) && Object.values((v.kuis || {}).best || {}).every(x => obj(x) && nilai(x.score))
      && Object.values(v.sim || {}).every(x => obj(x) && [x.best, x.last].every(r => r == null || (obj(r) && nilai(r.score)))) && Object.values(v.dnd || {}).every(x => obj(x) && (x.best == null || (obj(x.best) && Number.isFinite(x.best.benar) && Number.isFinite(x.best.n)))),
    "gl-uji": v => obj(v) && Object.entries(v).every(([k, x]) => PEL().includes(k) && obj(x) && nilai(x.pct) && aman(x.label)),
    "gl-capai": v => obj(v) && v.v === 1 && obj(v.q) && obj(v.buka),
    "gl-gami": v => obj(v) && Array.isArray(v.ledger) && v.ledger.every(e => obj(e) && aman(e.key) && Number.isFinite(e.xp) && obj(e.meta))
      && (v.days == null ? v.schemaVersion < 2 : Array.isArray(v.days) && v.days.every(x => /^\d{4}-\d\d-\d\d$/.test(x))) && ["badges", "att", "quests", "remedial", "skip"].every(k => !(k in v) || obj(v[k]))
      && Object.values(v.quests || {}).every(x => obj(x) && Array.isArray(x.goals) && x.goals.every(t => GLG.CFG.quest.goals.some(g => g.type === t)))
      && Object.entries(v.remedial || {}).every(([m, x]) => /^(all|b\d+)$/.test(m) && obj(x) && nilai(x.score) && Array.isArray(x.les) && x.les.every(y => obj(y) && PEL().includes(y.k) && Number.isFinite(y.c))) && Number.isFinite(v.schemaVersion) && v.schemaVersion <= GLG.CFG.schemaVersion,
    "gl-badge": Array.isArray,
    "gl-ui": v => obj(v) && (v.nama == null || (typeof v.nama === "string" && v.nama.length <= 200)),
    "gl-log": v => obj(v) && Array.isArray(v.events) && Array.isArray(v.sessions),
    "gl-ord": v => String(v) === "2"
  };

  /* ---------- cadangan ---------- */
  function ekspor() {
    /* dibaca dari keadaan yang sedang berjalan, supaya yang gagal disimpan browser pun ikut terbawa */
    const L = GLS.db.load(), c = GLCAP.load(), ada = x => Object.keys(x).length, hidup = { "mer-done": [...done], "gl-gami": GLG.state(), "gl-uji": GLUJI.load() };
    if (ada(L.kuis.best) || ada(L.dnd) || ada(L.sim)) hidup["gl-latihan"] = L; if (c.akhir || ada(c.q)) hidup["gl-capai"] = c;
    const data = {}; KUNCI[VERSI].forEach(k => { const v = hidup[k] || GLG.storage.get(k); if (v != null) data[k] = v });
    return { format: FORMAT, version: VERSI, exported: new Date().toISOString(), schemaVersion: GLG.CFG.schemaVersion, data };
  }
  function unduhBerkas(nama, isi) { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([isi], { type: "application/json" })); a.href = u; a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000) }
  const tgl = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function unduh() {
    try { GLG.log && GLG.log("export", {}); unduhBerkas(`growthlab-progres-${tgl(new Date())}.json`, JSON.stringify(ekspor(), null, 2)) } catch (e) { toast("Cadangan gagal dibuat. Muat ulang halaman, lalu coba lagi."); return false }
    try { localStorage.setItem("gl-cadang", JSON.stringify({ t: Date.now() })) } catch (e) {} lukis(); toast("Cadangan diunduh. Simpan filenya di tempat yang aman."); return true;
  }

  /* membaca file: melempar Error dengan pesan yang bisa ditampilkan apa adanya */
  function periksa(txt) {
    let o; try { o = JSON.parse(txt) } catch (e) { throw Error("File ini bukan JSON yang utuh. Mungkin terpotong saat diunduh atau pernah diubah. Coba file cadangan lain.") }
    if (!obj(o) || o.format !== FORMAT || !obj(o.data)) throw Error("File ini bukan cadangan GrowthLab. Pilih file bernama growthlab-progres-(tanggal).json.");
    if (!Number.isInteger(o.version) || o.version < 1) throw Error("Versi file cadangan tidak dikenali, jadi file ini tidak dipakai.");
    if (o.version > VERSI) throw Error("Cadangan ini dibuat oleh GrowthLab yang lebih baru. Muat ulang situs supaya versinya sama, lalu coba lagi.");
    const d = {}; for (const k of KUNCI[o.version]) if (o.data[k] != null) { if (!CEK[k](o.data[k])) throw Error(`Bagian “${NAMA[k]}” di file ini rusak, jadi tidak ada yang diubah. Coba file cadangan lain.`); d[k] = o.data[k] }
    if (!BELAJAR.some(k => k in d)) throw Error("File cadangan ini kosong, tidak ada progres di dalamnya.");
    if (d["gl-capai"]) d["gl-capai"] = GLCAP.bersih(d["gl-capai"]);
    return { d, versi: o.version, t: Date.parse(o.exported) || null };
  }
  const ringkas = f => { const L = f("gl-latihan") || {}, K = L.kuis || {}, S = L.sim || {};
    return { pel: new Set(f("mer-done") || []).size, kuis: Object.keys(K.best || {}).length, dnd: Object.keys(L.dnd || {}).length, sim: Object.values(S).filter(x => x && x.best).length, xp: ((f("gl-gami") || {}).ledger || []).reduce((a, e) => a + (+e.xp || 0), 0) } };

  let beku = false;   /* sesudah data diganti, salinan lama di memori modul lain tidak boleh menimpanya sebelum halaman dimuat ulang */
  const bekukan = () => { beku = true; GLG.storage = { get: GLG.storage.get, set: () => true } };
  /* beri tahu tab GrowthLab lain bahwa datanya baru saja diganti. Tab itu berhenti menulis lalu memuat ulang, supaya salinan lamanya tidak menimpa. */
  const siarkan = () => { try { localStorage.setItem("gl-epoch", Date.now() + "-" + Math.random()); localStorage.removeItem("gl-epoch") } catch (e) {} };
  addEventListener("storage", e => { if (e.key === "gl-epoch" && e.newValue) { bekukan(); muat("Data GrowthLab baru saja diganti di tab lain, jadi halaman ini dimuat ulang.") } });
  const muat = pesan => { try { sessionStorage.setItem("gl-flash", pesan) } catch (e) {} location.reload() };
  const tulis = isi => { const lama = {}; for (const k in isi) lama[k] = mentah(k);
    try { for (const k in isi) { if (isi[k] == null) localStorage.removeItem(k); else { localStorage.setItem(k, isi[k]); if (localStorage.getItem(k) !== isi[k]) throw Error() } } return true }
    catch (e) { for (const k in lama) try { localStorage.removeItem(k) } catch (_) {} for (const k in lama) if (lama[k] != null) try { localStorage.setItem(k, lama[k]) } catch (_) {} return false } };

  /* mengganti progres dengan isi cadangan; false = gagal dan data lama sudah dikembalikan */
  function pulihkan({ d, versi }) {
    const isi = {}, raw = {};
    for (const k of KUNCI[versi]) { if (k in d) isi[k] = JSON.stringify(d[k]); else if (BELAJAR.includes(k) || k === "gl-ord") isi[k] = null; if (k in isi) raw[k] = mentah(k) }
    let bisaBatal = true; try { localStorage.setItem("gl-pulih", JSON.stringify({ t: Date.now(), raw })) } catch (e) { bisaBatal = false; try { localStorage.removeItem("gl-pulih") } catch (_) {} }
    if (!tulis(isi)) { try { localStorage.removeItem("gl-pulih") } catch (e) {} return false }
    bekukan(); siarkan(); return { bisaBatal };
  }
  function batalkan() { const p = baca("gl-pulih"); if (!obj(p) || !obj(p.raw)) return false; const isi = {}; for (const k of KUNCI[VERSI]) if (k in p.raw) isi[k] = p.raw[k]; if (!tulis(isi)) return false; bekukan(); localStorage.removeItem("gl-pulih"); siarkan(); return true }
  { const p = baca("gl-pulih"); if (p && !(Date.now() - p.t < 7 * HARI)) try { localStorage.removeItem("gl-pulih") } catch (e) {} }

  /* ---------- dialog ---------- */
  const waktu = t => new Date(t).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  function pilih() { const i = document.createElement("input"); i.type = "file"; i.accept = "application/json,.json"; i.hidden = true; i.dataset.cadang = ""; document.querySelectorAll("[data-cadang]").forEach(x => x.remove()); document.body.append(i);
    i.onchange = () => { const f = i.files[0]; i.remove(); if (f) bukaBerkas(f) }; i.click() }
  const tolak = pesan => GLKABAR.dialog({ judul: "Cadangan tidak bisa dipakai", isi: `<p>${pesan}</p><p class="gst-keep">Progresmu sekarang tidak berubah.</p>`, tombol: [["Tutup", "", null], ["Pilih file lain", "p", () => { setTimeout(pilih, 50) }]] });
  async function bukaBerkas(f) {
    let c; try { if (f.size > 5e6) throw Error("File ini lebih dari 5 MB, terlalu besar untuk cadangan GrowthLab. Periksa lagi file yang kamu pilih."); c = periksa(await f.text()) } catch (e) { return tolak(e.message || "File tidak bisa dibaca. Coba pilih lagi.") }
    const a = ringkas(baca), b = ringkas(k => c.d[k]), br = (t, k, n = "") => `<tr><th scope="row">${t}</th><td>${a[k]}${n}</td><td>${b[k]}${n}</td></tr>`;
    GLKABAR.dialog({ judul: "Pulihkan dari cadangan?", isi: `<p>Cadangan ${c.t ? `dari <b>${waktu(c.t)}</b>` : "tanpa tanggal"}. Progres di browser ini akan <b>diganti</b>, bukan digabung.</p>
      <table class="cd-t"><thead><tr><td></td><th scope="col">Sekarang</th><th scope="col">Di cadangan</th></tr></thead><tbody>${br("Pelajaran selesai", "pel")}${br("Mode kuis dikerjakan", "kuis")}${br("Drag &amp; drop", "dnd")}${br("Simulasi tamat", "sim")}${br("XP", "xp")}</tbody></table>
      ${b.pel < a.pel || b.xp < a.xp ? `<p class="cd-w"><b>Perhatian:</b> cadangan ini berisi lebih sedikit daripada progresmu sekarang.</p>` : ""}
      ${c.versi < 2 ? "<p>Ini cadangan format lama. Uji pemahaman dan capaian tujuan yang ada di browser ini tetap dipertahankan.</p>" : ""}<p class="gst-keep">Pengaturan tampilan tidak ikut berubah. Pemulihan bisa dibatalkan selama 7 hari.</p>`,
      tombol: [["Batal", "", null], ["Ganti progres", "p", (d, x, salah) => { const r = pulihkan(c); if (!r) { salah("Pemulihan gagal karena browser menolak menyimpan. Progres lamamu sudah dikembalikan utuh."); x.textContent = "Coba lagi"; return false } muat(r.bisaBatal ? "Progres dipulihkan dari cadangan." : "Progres dipulihkan. Ruang penyimpanan terbatas, jadi pemulihan ini tidak bisa dibatalkan.") }]] });
  }

  /* ---------- bagian "Data dan cadangan" di Pengaturan ---------- */
  const kb = n => n < 1024 ? n + " B" : Math.round(n / 1024).toLocaleString("id-ID") + " KB", ukuran = k => { const v = mentah(k); return v == null ? 0 : (k.length + v.length) * 2 };
  function badan() {
    const c = baca("gl-cadang"), p = baca("gl-pulih"), r = baca("gl-rusak"), ok = GLKABAR.bisaSimpan(), tot = INV.reduce((a, x) => a + ukuran(x[0]), 0), G = { belajar: "Ya", profil: "Ya", tampilan: "Tidak", sistem: "Tidak" };
    return `<p class="gst-store ${ok ? "ok" : "warn"}"><i aria-hidden="true"></i>${ok ? `Penyimpanan browser berfungsi. GrowthLab memakai ${kb(tot)}.` : `Browser menolak menyimpan. Progres hanya bertahan selama halaman ini terbuka. <a href="#/petunjuk/tidak-tersimpan">Cara mengatasi</a>`}</p>
      ${r ? `<div class="gst-row cd-r"><div class="gst-l"><b>Ada data yang tidak bisa dibaca</b><p>${Object.keys(r.d || {}).map(k => NAMA[k] || "Lainnya").join(", ")}. Kalau punya cadangan, pulihkan dari file. Kalau tidak, unduh dulu data ini atau abaikan.</p></div><div class="cd-b"><button type="button" class="btn" data-cd="rusak-unduh">Unduh data ini</button><button type="button" class="btn" data-cd="rusak-hapus">Abaikan</button></div></div>` : ""}
      ${p ? `<div class="gst-row"><div class="gst-l"><b>Batalkan pemulihan terakhir</b><p>Mengembalikan progres seperti sebelum pemulihan ${waktu(p.t)}. Progres sesudahnya akan hilang.</p></div><button type="button" class="btn" data-cd="batal">Batalkan pemulihan</button></div>` : ""}
      <div class="gst-row"><div class="gst-l"><b>Unduh cadangan</b><p>Satu file berisi progres, nilai, XP, nama, dan catatanmu. ${c && c.t ? `Terakhir diunduh ${waktu(c.t)}.` : "Kamu belum pernah mengunduhnya."}</p></div><button type="button" class="btn p" data-cd="unduh">Unduh cadangan</button></div>
      <div class="gst-row"><div class="gst-l"><b>Pulihkan dari file</b><p>Isi file diperiksa dan ditampilkan dulu sebelum mengganti progresmu. <a href="#/petunjuk/cadangan">Cara pindah perangkat</a></p></div><button type="button" class="btn" data-cd="pilih">Pilih file</button></div>
      <details class="cd-i"><summary>Data yang tersimpan di browser ini</summary><div class="cd-g" role="region" aria-label="Daftar data tersimpan" tabindex="0"><table class="cd-t"><thead><tr><th scope="col">Data</th><th scope="col">Ikut cadangan</th><th scope="col">Ukuran</th></tr></thead><tbody>${INV.filter(x => ukuran(x[0])).map(([k, t, d, g]) => `<tr><th scope="row">${t}<small>${d.replace("&", "&amp;")}</small></th><td>${G[g]}</td><td>${kb(ukuran(k))}</td></tr>`).join("")}</tbody></table></div>
        <p>Semuanya hanya ada di browser ini dan tidak dikirim ke mana pun. Karena itu progres tidak pindah sendiri ke perangkat lain. <a href="#/privacy">Baca kebijakan privasi</a></p></details>
      <div class="gst-row gst-danger"><div class="gst-l"><b>Hapus semua data</b><p>Menghapus seluruh data GrowthLab di browser ini, termasuk nama, catatan, dan pengaturan.</p></div><button type="button" class="btn gst-btn-d" data-cd="hapus">Hapus semua</button></div>`;
  }
  const html = () => `<div id="cd-isi">${badan()}</div>`, lukis = () => { const e = document.getElementById("cd-isi"); if (e) { const o = (e.querySelector("details") || {}).open; e.innerHTML = badan(); if (o) e.querySelector("details").open = true } };
  const hapusSemua = () => { bekukan(); INV.forEach(x => { try { localStorage.removeItem(x[0]) } catch (e) {} }); try { sessionStorage.clear() } catch (e) {} siarkan() };
  const AKSI = {
    unduh, pilih,
    batal: () => GLKABAR.dialog({ judul: "Batalkan pemulihan?", isi: "<p>Progres kembali seperti sebelum pemulihan. Yang kamu kerjakan sesudahnya akan hilang.</p>", tombol: [["Tidak jadi", "", null], ["Ya, kembalikan", "p", (d, x, s) => { if (batalkan()) return muat("Pemulihan dibatalkan. Progres sebelumnya kembali."); s("Gagal mengembalikan. Data sekarang tidak berubah."); return false }]] }),
    "rusak-unduh": () => unduhBerkas("growthlab-data-rusak.json", mentah("gl-rusak") || "{}"),
    "rusak-hapus": () => { try { localStorage.removeItem("gl-rusak") } catch (e) {} lukis(); toast("Data yang disisihkan sudah dihapus.") },
    hapus: () => GLKABAR.dialog({ judul: "Hapus semua data GrowthLab?", isi: "<p>Progres, nilai, XP, lencana, nama, catatan, dan pengaturan akan dihapus dari browser ini dan <b>tidak bisa dikembalikan</b>. File cadangan yang pernah kamu unduh tidak ikut terhapus.</p>",
      tombol: [["Batal", "", null], ["Unduh cadangan dulu", "", () => { unduh(); return false }], ["Ya, hapus semua", "gst-btn-d", () => { hapusSemua(); location.hash = "#/"; muat("Semua data GrowthLab di browser ini sudah dihapus.") }]] })
  };
  document.addEventListener("click", e => { const b = e.target.closest("[data-cd]"); if (b) AKSI[b.dataset.cd]() });
  return { INV, BELAJAR, KUNCI, VERSI, ekspor, periksa, pulihkan, batalkan, bukaBerkas, unduh, html, bekukan, siarkan, beku: () => beku };
})();
