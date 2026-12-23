// Data dan cadangan: node tests/t-data.js [chrome|webkit] [lebar] [tinggi]
// Unduh dan pulihkan sungguhan (file asli), file rusak, versi lama dan lebih baru, gagal tulis, batal, reset, hapus semua, data rusak di browser.
const { chromium, webkit } = require("playwright"), fs = require("fs");
const BASE = process.env.BASE || "http://localhost:8000/index.html";
const A = process.argv.slice(2), which = A[0] || "chrome", W = +(A[1] || 1280), H = +(A[2] || 800);
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("GAGAL", m) } };
const ISI = { "gl-tur": '{"s":"selesai"}', "gl-petunjuk": '{"mati":true}', "mer-done": '["0-0","0-1","0-2"]', "gl-ord": '"2"', "gl-uji": '{"0-0":{"pct":80,"label":"Baik","ts":1}}', "gl-ui": '{"nama":"Uji Coba","catatan":{"0-0":"catatan saya"}}', "gl-pref": '{"theme":"dark"}', "gl-capai": '{"v":1,"q":{"0-0":{"b":2,"n":2,"t":5}},"buka":{},"akhir":"0-1"}' };
(async () => {
  const b = await (which === "webkit" ? webkit : chromium).launch(which === "chrome" ? { channel: "chrome" } : {}), errs = [];
  /* satu halaman baru dengan isi localStorage tertentu (ditulis sekali saja) */
  const buka = async (isi, h = "#/pengaturan", awal) => {
    const c = await b.newContext({ viewport: { width: W, height: H }, acceptDownloads: true }); if (awal) await c.addInitScript(awal);
    await c.addInitScript(o => { if (localStorage.getItem("uji-siap")) return; for (const k in o) localStorage.setItem(k, o[k]); localStorage.setItem("uji-siap", "1") }, isi);
    const p = await c.newPage(); p.setDefaultTimeout(9000); p.setDefaultNavigationTimeout(30000); p.on("pageerror", e => errs.push(e.message)); await p.goto(BASE + h); await siap(p); return p };
  const siap = p => p.waitForFunction(() => !document.getElementById("zpre") && window.GLDATA && window.GLG && GLG.storage && document.querySelector("#cd-isi, h1"), null, { timeout: 15000 }).then(() => p.waitForTimeout(400));
  const ls = (p, k) => p.evaluate(k => localStorage.getItem(k), k), dlg = p => p.locator("dialog.kb-d[open]");
  const pilih = async (p, isi, nama = "c.json") => { const [f] = await Promise.all([p.waitForEvent("filechooser"), p.locator('#cd-isi [data-cd="pilih"]').click()]); await f.setFiles({ name: nama, mimeType: "application/json", buffer: Buffer.from(isi) }); await dlg(p).waitFor() };
  const muatUlang = async (p, aksi) => { await p.evaluate(() => window.__lama = 1); await aksi(); await p.waitForFunction(() => !window.__lama); await siap(p) };

  /* empat bagian sekaligus supaya mesin tidak kelebihan beban */
  const antre = [
    /* 1. unduh, pulihkan di perangkat lain, batalkan */
    async () => {
      const p = await buka(ISI), sisa = await p.evaluate(() => Object.keys(localStorage).filter(k => k !== "uji-siap" && !GLDATA.INV.some(x => x[0] === k)));
      ok(!sisa.length, "semua kunci terdaftar di INV: " + sisa);
      ok(/belum pernah/.test(await p.locator("#cd-isi").textContent()), "status belum pernah diunduh");
      const [d] = await Promise.all([p.waitForEvent("download"), p.locator('#cd-isi [data-cd="unduh"]').click()]), txt = fs.readFileSync(await d.path(), "utf8"), o = JSON.parse(txt);
      ok(/^growthlab-progres-\d{4}-\d\d-\d\d\.json$/.test(d.suggestedFilename()), "nama file"); ok(o.version === 2 && o.format === "growthlab-progres" && o.data["gl-uji"] && o.data["gl-capai"] && !o.data["gl-pref"], "isi file versi 2");
      ok(/Terakhir diunduh/.test(await p.locator("#cd-isi").textContent()), "tanggal cadangan tercatat");
      const q = await buka({ "gl-tur": '{"s":"selesai"}', "gl-petunjuk": '{"mati":true}', "mer-done": '["0-0"]', "gl-ord": '"2"', "gl-pref": '{"theme":"light"}' });
      await pilih(q, txt); const t = await dlg(q).textContent(); ok(/Pelajaran selesai\s*1\s*3/.test(t), "pratinjau membandingkan jumlah: " + t.slice(0, 200));
      await dlg(q).getByText("Batal", { exact: true }).click(); ok((await ls(q, "mer-done")) === '["0-0"]', "batal tidak mengubah data");
      await pilih(q, txt); await muatUlang(q, () => dlg(q).getByText("Ganti progres").click());
      ok(JSON.parse(await ls(q, "mer-done")).length === 3, "progres dipulihkan"); ok(/80/.test(await ls(q, "gl-uji")), "uji pemahaman dipulihkan"); ok(/Uji Coba/.test(await ls(q, "gl-ui")) && /catatan saya/.test(await ls(q, "gl-ui")), "nama dan catatan dipulihkan");
      ok(/light/.test(await ls(q, "gl-pref")), "pengaturan tidak ikut berubah"); ok(JSON.stringify(JSON.parse(await ls(q, "gl-log")).events).includes(JSON.stringify(o.data["gl-log"].events[0]).slice(1, -1)), "catatan aktivitas dari cadangan tidak tertimpa");
      ok(await q.evaluate(() => done.size === 3), "halaman memakai data yang dipulihkan");
      await q.locator('#cd-isi [data-cd="batal"]').click(); await muatUlang(q, () => dlg(q).getByText("Ya, kembalikan").click());
      ok((await ls(q, "mer-done")) === '["0-0"]' && !(await ls(q, "gl-pulih")), "pemulihan dibatalkan"); ok(!(await ls(q, "gl-uji")), "kunci yang dulu tidak ada dihapus lagi");
    },
    /* 1b. data hasil pemakaian sungguhan harus lolos pemeriksaan sendiri: XP terpakai untuk petunjuk, simulasi, dan drag & drop */
    async () => {
      const semua = JSON.stringify([0, 1, 2].flatMap(i => [0, 1, 2, 3, 4].map(j => i + "-" + j))), c = await b.newContext({ viewport: { width: W, height: H } }); await c.addInitScript(m => { (localStorage.setItem("gl-tur", '{"s":"selesai"}'), localStorage.setItem("gl-petunjuk", '{"mati":true}')); localStorage.getItem("mer-done") || localStorage.setItem("mer-done", m) }, semua);
      const p = await c.newPage(); p.setDefaultTimeout(9000); p.setDefaultNavigationTimeout(30000); p.on("pageerror", e => errs.push(e.message)); await p.goto(BASE + "?debug=1#/latihan/sim"); await siap(p);
      for (const m of ["best", "worst"]) for (const id of ["s1", "s2", "s3"]) { await p.evaluate(([m, id]) => { const e = document.querySelector(`[data-sm="dbg"][data-m="${m}"][data-id="${id}"]`); e && e.click() }, [m, id]); await p.waitForTimeout(250); await p.goto(BASE + `?debug=1&u=${m}${id}#/latihan/sim`); await siap(p) }
      const r = await p.evaluate(() => { const s = GLG.spend(15, "uji-petunjuk", { label: "Petunjuk kuis Bab 1" }), d = GLS.db.load(); GLG.emit("quiz", { m: "b0", score: 80, benar: 8, n: 10, wrong: [] }); const e = GLDATA.ekspor(); let g = ""; try { GLDATA.periksa(JSON.stringify(e)) } catch (x) { g = x.message } return { g, sim: Object.keys(d.sim).length, neg: e.data["gl-gami"].ledger.some(x => x.xp < 0), s: !!s } });
      ok(r.sim === 3 && !r.g, "cadangan dari pemakaian sungguhan diterima: " + JSON.stringify(r)); ok(r.neg, "contoh memuat XP yang dipakai");
    },
    /* 2. file yang harus ditolak tanpa mengubah apa pun */
    async () => {
      const p = await buka(ISI), dasar = JSON.stringify(await p.evaluate(() => GLDATA.ekspor())), u = f => { const o = JSON.parse(dasar); f(o); return JSON.stringify(o) };
      const sebelum = await p.evaluate(() => JSON.stringify(GLDATA.BELAJAR.map(k => localStorage.getItem(k))));
      for (const [nama, isi, pola] of [["bukan JSON", "halo", /bukan JSON/], ["terpotong", dasar.slice(0, 200), /terpotong/], ["file lain", '{"a":1}', /bukan cadangan/], ["versi lebih baru", u(o => o.version = 3), /lebih baru/], ["versi aneh", u(o => o.version = "x"), /tidak dikenali/],
        ["pelajaran tidak ada", u(o => o.data["mer-done"] = ["9-9"]), /rusak/], ["nilai di luar batas", u(o => o.data["gl-uji"] = { "0-0": { pct: 900 } }), /rusak/], ["tipe salah", u(o => o.data["gl-latihan"] = []), /rusak/], ["XP bukan angka", u(o => o.data["gl-gami"].ledger = [{ key: "a", xp: "9" }]), /rusak/],
        ["skrip di skor simulasi", u(o => o.data["gl-latihan"] = { v: 2, kuis: {}, dnd: {}, sim: { s1: { best: { score: "<img src=x>" } } } }), /rusak/], ["skrip di label", u(o => o.data["gl-uji"] = { "0-0": { pct: 9, label: "<img src=x onerror=window.XSS=1>" } }), /rusak/], ["skema XP lebih baru", u(o => o.data["gl-gami"].schemaVersion = 99), /rusak/], ["kosong", u(o => o.data = {}), /kosong/], ["terlalu besar", "x".repeat(5e6 + 9), /5 MB/]]) {
        await pilih(p, isi); const t = await dlg(p).textContent(); ok(pola.test(t) && /tidak berubah/.test(t), "ditolak: " + nama + " -> " + t.slice(0, 120)); await p.keyboard.press("Escape"); await dlg(p).waitFor({ state: "detached" }) }
      ok(sebelum === await p.evaluate(() => JSON.stringify(GLDATA.BELAJAR.map(k => localStorage.getItem(k)))), "data utuh setelah semua penolakan");
      /* nama dan catatan boleh berisi apa saja, tetapi tidak boleh dijalankan sebagai HTML di halaman mana pun */
      const jahat = '<img src=x onerror="window.XSS=1">'; await pilih(p, u(o => { o.data["gl-ui"] = { nama: jahat, catatan: { "0-0": jahat } }; o.data["gl-latihan"] = { v: 2, kuis: { best: { all: { score: 50, label: jahat } } }, dnd: { traps: { best: { benar: 1, n: 2, t: jahat }, label: jahat } }, sim: { s1: { best: { score: 5, label: jahat, ending: jahat, path: jahat }, endings: [jahat] } } }; o.data["gl-log"] = { events: [{ t: jahat, ts: 1 }], sessions: [] } }));
      await muatUlang(p, () => dlg(p).getByText("Ganti progres").click());
      for (const h of ["#/", "#/lesson/0-0", "#/latihan", "#/latihan/kuis", "#/latihan/dnd", "#/latihan/sim", "#/progres", "#/tujuan", "#/pengaturan"]) { await p.evaluate(h => location.hash = h, h); await p.waitForTimeout(500) }
      await p.evaluate(() => { const e = document.querySelector(".sbn-lv, .gx-chip, [data-gx-open], .gx-open"); e && e.click() }); await p.waitForTimeout(400);
      ok(!(await p.evaluate(() => window.XSS)), "HTML di cadangan tidak dijalankan");
    },
    /* 3. cadangan format lama (versi 1) */
    async () => {
      const p = await buka(ISI), o = await p.evaluate(() => GLDATA.ekspor()); o.version = 1; delete o.data["gl-uji"]; delete o.data["gl-capai"]; o.data["mer-done"] = ["0-0"];
      await pilih(p, JSON.stringify(o)); const t = await dlg(p).textContent(); ok(/format lama/.test(t) && /lebih sedikit/.test(t), "peringatan format lama dan isi lebih sedikit");
      await muatUlang(p, () => dlg(p).getByText("Ganti progres").click()); ok((await ls(p, "mer-done")) === '["0-0"]' && /80/.test(await ls(p, "gl-uji")) && /akhir/.test(await ls(p, "gl-capai")), "versi 1 dipulihkan, data yang tidak dikenalnya dipertahankan");
    },
    /* 4. browser menolak menulis di tengah pemulihan: semua kembali seperti semula */
    async () => {
      const p = await buka(ISI), o = await p.evaluate(() => GLDATA.ekspor()); o.data["mer-done"] = ["0-0"]; const kunci = () => p.evaluate(() => JSON.stringify(GLDATA.KUNCI[2].filter(k => k !== "gl-log").map(k => localStorage.getItem(k)))), s = await kunci();
      await pilih(p, JSON.stringify(o)); await p.evaluate(() => { const f = Storage.prototype.setItem; let sekali = 1; Storage.prototype.setItem = function (k, v) { if (k === "gl-gami" && sekali) { sekali = 0; throw new DOMException("penuh", "QuotaExceededError") } return f.call(this, k, v) } });
      await dlg(p).getByText("Ganti progres").click(); ok(/dikembalikan utuh/.test(await dlg(p).textContent()) && await dlg(p).getByText("Coba lagi").isVisible(), "pesan gagal dan tombol coba lagi"); ok(s === await kunci(), "rollback lengkap");
      await muatUlang(p, () => dlg(p).getByText("Coba lagi").click()); ok((await ls(p, "mer-done")) === '["0-0"]', "coba lagi berhasil");
    },
    /* 5. data rusak di browser disisihkan, bukan ditimpa */
    async () => {
      const p = await buka({ ...ISI, "mer-done": '["0-0","0-', "gl-uji": "[1]" }, "#/"), r = JSON.parse(await ls(p, "gl-rusak"));
      ok(r && r.d["mer-done"] === '["0-0","0-' && r.d["gl-uji"] === "[1]", "data mentah disimpan di gl-rusak"); ok(/disisihkan/.test(await p.locator(".kb").textContent()), "kabar data rusak"); ok(/Uji Coba/.test(await ls(p, "gl-ui")), "data lain utuh");
      await p.locator(".kb-a").click(); await p.locator('[data-cd="rusak-hapus"]').waitFor(); const [d] = await Promise.all([p.waitForEvent("download"), p.locator('[data-cd="rusak-unduh"]').click()]); ok(/0-0/.test(fs.readFileSync(await d.path(), "utf8")), "data rusak bisa diunduh");
      await p.locator('[data-cd="rusak-hapus"]').click(); ok(!(await ls(p, "gl-rusak")), "diabaikan");
    },
    /* 6. penyimpanan menolak: situs tetap jalan dan pengguna diberi tahu */
    async () => {
      const p = await buka(ISI, "#/pengaturan", () => { const f = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (this === localStorage && localStorage.getItem("uji-siap")) throw new DOMException("penuh", "QuotaExceededError"); return f.call(this, k, v) } });
      ok(/menolak menyimpan/.test(await p.locator(".kb").textContent()) && /menolak menyimpan/.test(await p.locator("#cd-isi").textContent()), "kabar penyimpanan ditolak"); await p.evaluate(() => location.hash = "#/lesson/0-0"); await p.waitForTimeout(700); ok(await p.locator("h1:visible").count() > 0, "pelajaran tetap terbuka");
    },
    /* 7. reset progres dan hapus semua */
    async () => {
      const p = await buka(ISI); await p.locator("#st-reset, [data-reset]").first().click(); await p.waitForTimeout(300); ok(await p.locator('#st-modal [data-cd="unduh"]').isVisible(), "reset menawarkan cadangan");
      await muatUlang(p, () => p.locator("#st-modal .gst-btn-d").click()); const s = await p.evaluate(() => GLDATA.BELAJAR.map(k => localStorage.getItem(k)).join("")); ok(!/0-0/.test(s), "progres kosong setelah reset: " + s.slice(0, 200)); ok(/Uji Coba/.test(await ls(p, "gl-ui")) && /dark/.test(await ls(p, "gl-pref")), "nama dan pengaturan tetap");
      await p.evaluate(() => location.hash = "#/pengaturan"); await p.locator('[data-cd="hapus"]').click(); await dlg(p).getByText("Batal", { exact: true }).click(); ok(/Uji Coba/.test(await ls(p, "gl-ui")), "batal hapus"); await p.locator('[data-cd="hapus"]').click();
      await muatUlang(p, () => dlg(p).getByText("Ya, hapus semua").click()); ok(!/Uji Coba|dark/.test(await p.evaluate(() => JSON.stringify({ ...localStorage }))), "semua data terhapus");
    }
  ].map((f, i) => () => f().catch(e => ok(false, `bagian ${i + 1} berhenti: ` + e.message.slice(0, 400))));
  await Promise.all([0, 1, 2, 3].map(async () => { while (antre.length) await antre.shift()() }));
  ok(!errs.length, "error halaman: " + [...new Set(errs)].slice(0, 4).join(" | "));
  await b.close(); console.log(`[data ${which} ${W}x${H}] ` + (bad ? `${bad} dari ${n} gagal` : `${n} pemeriksaan, SEMUA LOLOS`)); process.exit(bad ? 1 : 0);
})();
