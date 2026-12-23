// Pusat bantuan, pencarian, dan keadaan gagal: node tests/t-layanan.js [chrome|webkit] [lebar] [tinggi]
const { chromium, webkit } = require("playwright");
const BASE = process.env.BASE || "http://localhost:8000/index.html";
const A = process.argv.slice(2), which = A[0] || "chrome", W = +(A[1] || 1280), H = +(A[2] || 800), HP = W <= 760;
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("GAGAL", m) } };
(async () => {
  const b = await (which === "webkit" ? webkit : chromium).launch(which === "chrome" ? { channel: "chrome" } : {}), errs = [];
  const buka = async (h, siapkan) => { const c = await b.newContext({ viewport: { width: W, height: H } }); await c.addInitScript(() => { (localStorage.setItem("gl-tur", '{"s":"selesai"}'), localStorage.setItem("gl-petunjuk", '{"mati":true}')); localStorage.getItem("mer-done") || localStorage.setItem("mer-done", '["0-0","0-1"]') });
    const p = await c.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(30000); if (siapkan) await siapkan(p, c); else p.on("pageerror", e => errs.push(e.message)); await p.goto(BASE + h); await p.waitForFunction(() => !document.getElementById("zpre"), null, { timeout: 15000 }); await p.waitForTimeout(500); return p };
  const ke = async (p, h) => { await p.evaluate(h => location.hash = h, h); await p.waitForTimeout(700) };
  await Promise.all([
    /* bantuan: semua artikel dan semua tautannya menuju tempat yang ada */
    (async () => {
      const p = await buka("#/petunjuk"), A = await p.evaluate(() => GLBANTU.A.map(a => ({ id: a[0], ke: a[4] && a[4][1] }))); ok(A.length >= 15 && new Set(A.map(a => a.id)).size === A.length, "artikel unik");
      const T = new Set(["#/petunjuk/gagal-dimuat", "#/petunjuk/tidak-tersimpan", "#/petunjuk/cadangan"]); A.forEach(a => a.ke && a.ke[0] === "#" && T.add(a.ke));
      for (const h of T) { await ke(p, h); ok(!/tidak ditemukan|gagal dimuat/i.test(await p.title()) && await p.evaluate(() => ![...document.querySelectorAll("h1")].some(e => /tidak ditemukan/i.test(e.textContent) && e.offsetParent)), "tautan " + h) }
      const st = [...new Set(A.map(a => a.ke).filter(x => x && x[0] !== "#"))]; await ke(p, "#/pengaturan"); for (const s of st) ok(await p.evaluate(s => !!document.getElementById(s), s), "bagian Pengaturan " + s);
      await ke(p, "#/"); await ke(p, "#/petunjuk/cadangan"); await p.waitForTimeout(900); const r = await p.evaluate(() => { const e = document.getElementById("b-cadangan"), q = e.getBoundingClientRect(); return { o: e.open, t: q.top, f: document.activeElement === e.querySelector("summary") } }); ok(r.o && r.f && r.t > -5 && r.t < H * .7, "tautan langsung membuka artikel: " + JSON.stringify(r));
      await p.locator('#b-cadangan [data-ke]').click(); await p.waitForTimeout(1500); ok(await p.evaluate(() => { const e = document.getElementById("st-cadangan"), t = e && e.getBoundingClientRect().top; return e && t > -80 && t < innerHeight * .8 }), "tombol artikel menuju bagian Pengaturan");
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Pengaturan tanpa gulir samping"); await ke(p, "#/petunjuk"); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Bantuan tanpa gulir samping");
    })(),
    /* pencarian */
    (async () => {
      const p = await buka("#/lesson/0-1"), D = p.locator("dialog.cr"), q = p.locator("#cr-q"), hasil = () => p.locator(".cr-h li a").count();
      if (HP) await p.locator(".cr-hp").click(); else await p.keyboard.press("/"); await D.waitFor(); ok(await p.evaluate(() => document.activeElement.id === "cr-q"), "fokus di kotak cari"); ok(/Terakhir dibaca/i.test(await D.textContent()) && /Thoughts, Feelings/.test(await D.textContent()), "terakhir dibaca");
      const I = await p.evaluate(() => { const I = GLCARI.indeks(), c = j => I.filter(d => d.j === j).length; return { m: c("materi"), t: c("tujuan"), i: c("istilah"), g: GLD.GLOS.length, soal: I.some(d => GLD.QUIZ.some(s => d.isi.includes(s.q))) } }); ok(I.m === 18 && I.t === 15 && I.i === I.g && !I.soal, "indeks lengkap tanpa soal kuis " + JSON.stringify(I));
      await q.fill("burnout"); ok(await hasil() > 2 && /hasil/.test(await p.locator(".cr [role=status]").textContent()), "hasil burnout"); await p.locator('.cr [data-j="istilah"]').click(); ok(await p.locator(".cr-h li small").evaluateAll(x => x.length && x.every(e => e.textContent === "Istilah")), "saring jenis");
      await p.locator(".cr select").selectOption("0"); ok(await p.locator(".cr-0").count() === 1, "saring bab: kosong"); await p.locator("[data-semua]").click(); ok(await hasil() > 2, "cari di semua");
      await q.fill("<img src=x onerror=window.XSS=1>"); ok(await p.locator(".cr-0").count() === 1 && !(await p.evaluate(() => window.XSS)), "HTML di kotak cari aman"); await q.fill("(["); ok(await D.isVisible(), "tanda baca tidak merusak"); await q.fill("  "); ok(/Contoh pencarian/i.test(await D.textContent()), "spasi saja = keadaan awal");
      await q.fill("burnout"); await p.keyboard.press("ArrowDown"); ok(await p.evaluate(() => document.activeElement.matches(".cr-h li a")), "panah bawah"); await p.keyboard.press("ArrowUp"); ok(await p.evaluate(() => document.activeElement.id === "cr-q"), "panah atas kembali"); await p.keyboard.press("Escape"); await D.waitFor({ state: "detached" });
      ok(!(await p.evaluate(() => GLGERAK.terkunci())), "gulir dibuka lagi");
      const cari = async (t, j) => { await p.keyboard.press("Control+k"); await D.waitFor(); if (j) await p.locator(`.cr [data-j="${j}"]`).click(); await q.fill(t); await p.keyboard.press("Enter"); await D.waitFor({ state: "detached" }); await p.waitForTimeout(1500) };
      const sub = await p.evaluate(() => GLD.COURSE.chapters[0].l[0].bagian[1].h.replace(/<[^>]+>/g, "")); await cari(sub, "sub"); const sr = await p.evaluate(() => { const e = document.getElementById("s-1"); return { h: location.hash, t: e && e.getBoundingClientRect().top } }); ok(sr.h === "#/lesson/0-0" && sr.t > 0 && sr.t < H * .7, "subbab: menuju bagian yang tepat " + JSON.stringify([sub, sr]));
      const is = await p.evaluate(() => GLD.GLOS[20].t); await cari(is, "istilah"); ok(await p.evaluate(is => location.hash === "#/glosarium" && document.getElementById("gq").value === is, is), "istilah: glosarium tersaring"); await cari("cadangan", "bantuan"); ok(/#\/petunjuk\//.test(await p.evaluate(() => location.hash)), "bantuan");
      await cari("gabungan", "latihan"); ok(await p.evaluate(() => location.hash.startsWith("#/latihan/kuis")), "latihan"); await ke(p, "#/"); if (!HP) { await p.locator(".sbn-cr").click(); await D.waitFor(); await p.locator(".cr-x").click(); await D.waitFor({ state: "detached" }); ok(await p.evaluate(() => document.activeElement.matches(".sbn-cr")), "fokus kembali ke tombol") }
      await p.evaluate(() => GLCARI.dialog("zzzq")); await p.locator("[data-labi]").click(); await p.waitForTimeout(600); ok(await p.evaluate(() => document.getElementById("cin").value === "zzzq"), "diteruskan ke Labi"); await p.keyboard.press("/"); ok(!(await D.count()), "garis miring di kolom ketik tidak membuka pencarian");
    })(),
    /* halaman yang gagal digambar, lalu pulih */
    (async () => {
      const e = [], p = await buka("#/", p => { p.on("pageerror", x => e.push(x.message)) }); await p.evaluate(() => { window.__a = GLBELAJAR.progres; GLBELAJAR.progres = () => { throw Error("uji") } }); await ke(p, "#/progres");
      ok(await p.locator(".kb-g [data-muat]").isVisible() && /tidak berubah/.test(await p.locator(".kb-g").textContent()), "keadaan gagal tampil"); await ke(p, "#/course"); ok(await p.locator(".kb-g").waitFor({ state: "hidden", timeout: 3000 }).then(() => true, () => false), "halaman lain tetap bisa dibuka"); await ke(p, "#/progres"); await p.locator(".kb-g [data-muat]").click(); await p.waitForTimeout(2500); ok(!(await p.locator(".kb-g").count()) && /#\/progres/.test(p.url()), "Coba lagi memulihkan halaman"); ok(!e.length, "tidak ada error tak tertangkap: " + e);
      await ke(p, "#/tidak-ada"); ok(/tidak|404/i.test(await p.locator("h1:visible").first().textContent()), "halaman tidak ditemukan");
    })(),
    /* berkas skrip gagal diunduh */
    (async () => { const c = await b.newContext({ viewport: { width: W, height: H } }), p = await c.newPage(); await p.route("**/js/03-data.js*", r => r.abort()); await p.goto(BASE + "#/"); await p.waitForTimeout(800); ok(await p.locator("#gl-putus button").isVisible(), "pita gagal unduh"); ok(await p.evaluate(() => { const r = document.querySelector("#gl-putus button").getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e && !!e.closest("#gl-putus") }), "tombol muat ulang bisa ditekan"); await p.unroute("**/js/03-data.js*"); await p.locator("#gl-putus button").click(); await p.waitForTimeout(1500); ok(!(await p.locator("#gl-putus").count()), "pulih setelah muat ulang") })(),
    /* koneksi */
    (async () => { const p = await buka("#/course"); await p.context().setOffline(true); await p.locator('[data-kb="offline"]').waitFor(); ok(/video perlu internet/.test(await p.locator(".kb").textContent()), "kabar offline"); await ke(p, "#/lesson/0-0"); ok(await p.locator("h1:visible").count() > 0, "pelajaran terbuka saat offline"); await p.context().setOffline(false); await p.locator('[data-kb="online"]').waitFor(); ok(!(await p.locator('[data-kb="offline"]').count()), "kabar offline hilang") })()
  ].map((x, i) => x.catch(e => ok(false, `bagian ${i + 1} berhenti: ` + e.message.slice(0, 400)))));
  ok(!errs.length, "error halaman: " + [...new Set(errs)].slice(0, 4).join(" | "));
  await b.close(); console.log(`[layanan ${which} ${W}x${H}] ` + (bad ? `${bad} dari ${n} gagal` : `${n} pemeriksaan, SEMUA LOLOS`)); process.exit(bad ? 1 : 0);
})();
