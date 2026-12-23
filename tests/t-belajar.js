/* Alur belajar: halaman Tujuan dan Progres, penunjuk tahap, status capaian dari bukti nyata, dan ulasan setelah kuis.
   Pakai: BASE=http://localhost:8010/index.html node tests/t-belajar.js [chrome|webkit] [lebar] [tinggi] */
const { chromium, webkit } = require("playwright");
const [, , which = "chrome", W = "1280", H = "800"] = process.argv, BASE = process.env.BASE || "http://localhost:8010/index.html";
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("GAGAL", m) } };
(async () => {
  const b = await (which === "webkit" ? webkit : chromium).launch(which === "chrome" ? { channel: "chrome" } : {}), err = [];
  const buka = async (isi = {}) => {
    const c = await b.newContext({ viewport: { width: +W, height: +H }, reducedMotion: "reduce" }), p = await c.newPage(); p.setDefaultTimeout(9000);
    p.on("pageerror", e => err.push(e.message)); p.on("console", m => m.type() === "error" && err.push(m.text()));
    await c.addInitScript(x => { if (sessionStorage.getItem("uji")) return; sessionStorage.setItem("uji", "1"); (localStorage.setItem("gl-tur", '{"s":"selesai"}'), localStorage.setItem("gl-petunjuk", '{"mati":true}')); for (const k in x) localStorage.setItem(k, typeof x[k] === "string" ? x[k] : JSON.stringify(x[k])) }, isi);
    await p.goto(BASE + "#/"); await p.waitForFunction(() => window.GLCAP && !document.getElementById("zpre")); return p;
  };
  const ke = async (p, r) => { await p.evaluate(r => location.hash = r, r); await p.waitForTimeout(500) };
  const st = p => p.evaluate(() => GLCAP.semua().map(x => x.s).join(""));

  /* ---------- 1. pemetaan utuh dan pengguna baru ---------- */
  let p = await buka();
  const peta = await p.evaluate(() => GLCAP.semua().map(x => ({ k: x.k, soal: x.soal, b: !!x.l.abcd.b, dnd: x.dnd.length, sim: x.sim.length })));
  ok(peta.length === 15 && peta.every(x => x.b && x.soal >= 3), "15 tujuan, semuanya punya soal kuis"); ok(peta.reduce((a, x) => a + x.soal, 0) === await p.evaluate(() => GLD.QUIZ.length), "semua soal kuis terhubung ke tujuan");
  ok(peta.filter(x => x.dnd).length === 7 && peta.some(x => x.sim), "drag & drop dan simulasi terhubung");
  ok(await st(p) === "0".repeat(15), "pengguna baru: semua belum dipelajari");
  await p.click('.hero .btn.p'); await p.waitForTimeout(500); ok(p.url().endsWith("#/tujuan"), "Mulai belajar membuka Tujuan");
  ok(await p.locator("#pg h1").innerText().then(t => /tujuan pembelajaran/i.test(t.replace(/\s+/g, " "))), "judul Tujuan"); ok(await p.locator(".tjk>li").count() === 3, "3 kartu bab");
  await p.locator(".tjk summary").first().click(); ok(await p.locator(".tjk>li").first().locator("details li").count() === 5, "5 tujuan pelajaran terbuka");

  /* ---------- 2. urutan tahap, tidak ada yang selesai hanya karena dibuka ---------- */
  await p.click(".thn .btn.p"); await p.waitForTimeout(500); ok(p.url().endsWith("#/peta"), "Tujuan ke Peta konsep");
  ok(await p.locator('.thp [aria-current="step"]').innerText().then(t => /Peta/.test(t)), "penunjuk tahap Peta"); ok(!await p.locator("#tujuan-sec").count(), "tujuan tidak ganda di Peta");
  await p.click(".thn .btn.p"); await p.waitForTimeout(500); ok(p.url().endsWith("#/course"), "Peta ke Materi");
  await ke(p, "#/progres"); ok(await p.locator('.thn a[href="#/latihan"]').count() === 1, "Progres punya tombol sebelumnya"); ok(await st(p) === "0".repeat(15), "membuka halaman tidak mengubah status");
  ok(await p.locator("text=Mulai pelajaran pertama").count() === 1 && await p.locator("text=Belum ada latihan yang dikerjakan").count() === 1, "keadaan kosong");
  ok(!/selesai/i.test(await p.locator(".thp").innerText()), "tahap tidak mengaku selesai");
  await ke(p, "#/lesson/0-0"); ok((await st(p))[0] === "1", "pelajaran dibuka: sedang dipelajari"); await ke(p, "#/lesson/0-3"); ok((await st(p))[3] === "0", "pelajaran terkunci tidak tercatat");
  await ke(p, "#/lesson/0-0"); await p.evaluate(() => document.querySelector("#mark").click()); ok((await st(p))[0] === "2", "ditandai selesai: belum dievaluasi, bukan tercapai");

  /* ---------- 3. kuis sungguhan: dua soal pelajaran pertama dijawab salah ---------- */
  p = await buka({ "mer-done": ["0-0", "0-1", "0-2", "0-3", "0-4"] }); ok((await st(p)).startsWith("22222"), "materi selesai saja tidak dihitung tercapai");
  const main = async salah => {
    await ke(p, "#/"); await ke(p, "#/latihan"); await p.click('[data-qz="open"][data-m="b0"]'); await p.waitForSelector(".gq-lcard .gq-start"); await p.click('.gq-seg [data-v="0"]'); await p.waitForTimeout(300); await p.click(".gq-lcard .gq-start", { force: true });
    for (let i = 0, s = salah; i < 40; i++) {
      await p.waitForSelector(".gq-o:not(:disabled), .gq-res", { timeout: 15000 }); if (await p.$(".gq-res")) return;
      s = await p.evaluate(s => { const x = GLD.QUIZ.find(z => z.q === document.getElementById("gqq").textContent.trim()), L = [...document.querySelectorAll(".gq-o")], c = L.findIndex(b => b.querySelector("span").textContent === x.o[x.a]), no = x.l === 0 && s > 0; L[no ? (c + 1) % 4 : c].click(); return no ? s - 1 : s }, s);
      await p.click("#gqnext");
    }
  };
  await main(2); ok(await p.locator(".gq-res .ul-l li").count() === 1, "ulasan menunjuk satu pelajaran"); ok(/Recognise Your Strengths[\s\S]*2 dari 3/.test(await p.locator(".gq-res .ul-l").innerText()), "ulasan menyebut pelajaran dan jumlahnya");
  let s = await st(p); ok(s.startsWith("34444"), "status dari hasil kuis: " + s);
  await p.click('.gq-res [data-qz="close"]'); await ke(p, "#/progres"); ok(/Pelajari lagi/i.test(await p.locator(".pg-n").innerText()), "langkah berikutnya: pelajari lagi"); ok(await p.locator(".pg-h tbody tr").count() === 1, "riwayat 1 baris"); ok(await p.locator(".ul-l li").count() === 1, "daftar perlu dipelajari");
  await main(3); ok((await st(p))[0] === "3" && await p.evaluate(() => GLCAP.load().q["0-0"].b) === 1, "hasil lebih buruk tidak menurunkan hasil terbaik");
  await p.click('.gq-res [data-qz="close"]'); await main(0); ok((await st(p)).startsWith("44444"), "semua tercapai setelah diulang"); ok(/Tidak ada/.test(await p.locator(".gq-res .ul").innerText()), "ulasan kosong saat semua benar");
  await p.reload(); await p.waitForFunction(() => window.GLCAP); ok((await st(p)).startsWith("44444"), "bertahan setelah muat ulang");

  /* ---------- 4. data rusak dan data lama ---------- */
  p = await buka({ "gl-capai": '{"q":{"0-0":{"b":9,"n":3},"99-9":{"b":1,"n":1}},"buka":5,"akhir":"x"}' }); ok(await st(p) === "0".repeat(15), "data capaian rusak dibuang");
  p = await buka({ "gl-capai": "{rusak" }); await ke(p, "#/progres"); ok(await p.locator(".cp-b").count() === 3, "JSON rusak: halaman tetap tampil");
  p = await buka({ "mer-done": ["0-0", "0-1", "0-2", "0-3", "0-4"], "gl-latihan": { v: 2, kuis: { best: { b0: { score: 100, benar: 16, n: 16, t: 1 } }, hist: [], ptsBest: {} }, dnd: {}, sim: {}, akhir: {} } }); ok((await st(p)).startsWith("44444"), "skor 100 dari versi lama diakui");

  /* ---------- 5. tata letak ---------- */
  for (const r of ["#/tujuan", "#/peta", "#/progres"]) { await ke(p, r); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "luber " + r); ok(await p.evaluate(() => [...document.querySelectorAll("#pg .thp a,#pg .thn a")].every(a => a.getBoundingClientRect().height >= 32)), "tombol cukup besar " + r) }
  const mn = p.locator('.sbn [data-sk="progres"]').first(); if (+W > 760) ok(await mn.evaluate(e => e.classList.contains("cur")), "menu Progres aktif");
  ok(!err.length, "error: " + err.join(" | ")); console.log(bad ? `${bad} GAGAL dari ${n}` : `SEMUA LOLOS (${n})`); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log("GAGAL berhenti:", e.message.slice(0, 400)); process.exit(1) });
