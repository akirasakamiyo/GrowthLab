/* Petunjuk langkah berikutnya (js/57-petunjuk.js): pop up per tahap, panah ke tombol berikutnya, pil saat digulir, setelah pelajaran selesai, dan pengaturannya.
   Pakai: BASE=http://localhost:8010/index.html node tests/t-petunjuk.js [chrome|webkit] [lebar] [tinggi] */
const { chromium, webkit } = require("playwright");
const [, , which = "chrome", W = "1280", H = "800"] = process.argv, BASE = process.env.BASE || "http://localhost:8010/index.html", FOTO = process.env.FOTO;
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("GAGAL", m) } };
(async () => {
  const b = await (which === "webkit" ? webkit : chromium).launch(which === "chrome" ? { channel: "chrome" } : {}), err = [];
  const buka = async (r, isi = {}) => {
    const c = await b.newContext({ viewport: { width: +W, height: +H }, reducedMotion: "reduce" }), p = await c.newPage(); p.setDefaultTimeout(9000);
    p.on("pageerror", e => err.push(e.message)); p.on("console", m => m.type() === "error" && err.push(m.text()));
    await c.addInitScript(x => { if (sessionStorage.getItem("uji")) return; sessionStorage.setItem("uji", "1"); localStorage.setItem("gl-ord", '"2"'); for (const k in x) localStorage.setItem(k, JSON.stringify(x[k])) }, { "gl-tur": { s: "selesai" }, ...isi });
    await p.goto(BASE + r); await p.waitForFunction(() => window.GLPTJ && !document.getElementById("zpre")); return p;
  };
  const J = "dialog.ptj-d", judul = p => p.locator(J + " h2").innerText(), foto = (p, s) => FOTO && p.screenshot({ path: `${FOTO}/pj-${s}-${W}.png` });
  const tutup = async p => { await p.locator(J + " .btn.p").click(); await p.waitForTimeout(700) };
  const kertas = p => p.evaluate(() => { const b = document.querySelector(".gph"), t = document.querySelector(".gph-tgt"), r = b.getBoundingClientRect(), g = t && t.getBoundingClientRect();
    return { on: b.classList.contains("on") && !b.classList.contains("off"), teks: b.innerText, t: t && t.textContent.trim(), luber: r.left < 0 || r.right > innerWidth, tindih: !!g && r.left < g.right && r.right > g.left && r.top < g.bottom && r.bottom > g.top, pil: document.querySelector(".gph-pill").classList.contains("on") } });

  /* ---------- 1. satu alur penuh dari Tujuan sampai pelajaran ---------- */
  let p = await buka("#/tujuan"); await p.waitForSelector(J);
  ok(/tujuan/i.test(await judul(p)) && /Langkah 1 dari 5/.test(await p.locator(J).innerText()), "pop up Tujuan menyebut langkah 1 dari 5");
  ok(!(await kertas(p)).on, "panah tidak tampil di balik pop up"); ok(await p.evaluate(() => document.activeElement.closest("dialog.ptj-d") !== null), "fokus masuk ke pop up");
  ok(await p.evaluate(() => { const r = document.querySelector("dialog.ptj-d").getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }), "pop up muat di layar"); await foto(p, "pop");
  await tutup(p); let k = await kertas(p);
  /* gulir ke titik saat tombol atas dan tombol bawah sama-sama di luar layar */
  const tengah = () => p.evaluate(() => { const y = q => document.querySelector(q).getBoundingClientRect().bottom + scrollY; scrollTo(0, Math.min(y(".phr .btn.p") + 20, y(".thn .btn.p") - innerHeight - 90)) });
  ok(k.on && /Peta konsep/.test(k.t) && !k.tindih && !k.luber, "panah menunjuk tombol ke Peta konsep tanpa menutupinya: " + JSON.stringify(k)); await foto(p, "panah"); await p.setViewportSize({ width: +W, height: 600 });
  await tengah(); await p.waitForTimeout(700); k = await kertas(p);
  ok(!k.on && k.pil, "tombol di luar layar: pil tampil"); await foto(p, "pil");
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(700); ok((await kertas(p)).on, "di bawah halaman menunjuk tombol bawah");
  await tengah(); await p.waitForTimeout(700);
  await p.locator(".gph-pill").click(); await p.waitForSelector(J); ok(p.url().endsWith("#/peta") && /Langkah 2/.test(await p.locator(J).innerText()), "pil membuka Peta konsep dan pop up langkah 2");
  await p.locator(J + " .btn:not(.p):not(.ptj-mati)").click(); await p.waitForFunction(() => location.hash === "#/course"); await p.waitForSelector(J); ok(/Langkah 3/.test(await p.locator(J).innerText()), "tombol pop up langsung ke Materi");
  await p.keyboard.press("Escape"); await p.waitForTimeout(700); k = await kertas(p); ok(k.on && /kursus/i.test(k.t), "Esc menutup; panah ke tombol Mulai kursus");
  await p.click("#cont"); await p.waitForSelector(J); ok(/#\/lesson\/0-0$/.test(p.url()) && /Tandai selesai/.test(await p.locator(J).innerText()), "pop up pelajaran menjelaskan Tandai selesai"); await tutup(p);
  await p.locator("#mark").scrollIntoViewIfNeeded(); await p.click("#mark"); await p.waitForSelector(J); ok(/pertama selesai/i.test(await judul(p)), "pop up setelah pelajaran pertama"); await foto(p, "selesai");
  await p.locator(J + " .btn:not(.p)").click(); await p.waitForTimeout(800); k = await kertas(p); ok(k.t && /berikut/i.test(k.t) && !k.tindih, "panah ke Pelajaran berikut"); await foto(p, "lanjut");
  await p.locator("#nextl").click(); await p.waitForFunction(() => location.hash === "#/lesson/0-1"); await p.waitForTimeout(900); ok(!await p.locator(J).count(), "pop up pelajaran tidak berulang");

  /* ---------- 2. sudah dilihat: tidak kembali ---------- */
  await p.evaluate(() => location.hash = "#/tujuan"); await p.waitForTimeout(1200); k = await kertas(p); ok(!await p.locator(J).count() && !k.on && !k.pil, "tahap yang tombolnya sudah ditekan tidak ditunjuk lagi"); await p.context().close();
  p = await buka("#/tujuan", { "gl-petunjuk": { lihat: { "p-tujuan": 1 } } }); await p.waitForTimeout(900); ok(!await p.locator(J).count() && (await kertas(p)).on, "pop up sudah dilihat: tinggal panah");
  await p.locator(".gph-x").click(); await p.waitForTimeout(600); ok(!(await kertas(p)).on, "silang menutup panah"); await p.reload(); await p.waitForFunction(() => window.GLPTJ && !document.getElementById("zpre")); await p.waitForTimeout(900); k = await kertas(p); ok(!k.on && !k.pil, "tetap tertutup setelah dimuat ulang"); await p.context().close();

  /* ---------- 3. bab selesai, latihan terkunci dan terbuka ---------- */
  const bab = ["0-0", "0-1", "0-2", "0-3"], L = { "p-lesson": 1 };
  p = await buka("#/lesson/0-4", { "mer-done": bab, "gl-petunjuk": { lihat: L } }); await p.locator("#mark").scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await p.click("#mark"); await p.waitForSelector(J);
  ok(/Bab 1 selesai/i.test(await judul(p)), "pop up bab selesai"); await foto(p, "bab"); await p.locator(J + " .btn.p").click(); await p.waitForTimeout(1500); ok(/#\/latihan\/kuis\/b0/.test(p.url()) && await p.evaluate(() => document.documentElement.classList.contains("gx-lock")), "membuka Kuis Bab 1");
  k = await kertas(p); ok(!await p.locator(J).count() && !k.on && !k.pil, "kuis berjalan: tanpa petunjuk"); await p.context().close();
  p = await buka("#/latihan"); await p.waitForSelector(J); ok(/terkunci/i.test(await judul(p)), "Latihan terkunci dijelaskan"); await p.locator(J + " .btn:not(.p):not(.ptj-mati)").click(); await p.waitForFunction(() => location.hash === "#/lesson/0-0"); ok(true, "diarahkan ke pelajaran"); await p.context().close();

  /* ---------- 4. mati dan menyala lagi ---------- */
  p = await buka("#/tujuan"); await p.waitForSelector(J); await p.click(J + " .ptj-mati"); await p.waitForTimeout(600); await p.evaluate(() => location.hash = "#/peta"); await p.waitForTimeout(1200); k = await kertas(p); ok(!await p.locator(J).count() && !k.on && !k.pil, "dimatikan: semua hilang");
  await p.evaluate(() => location.hash = "#/pengaturan"); await p.waitForTimeout(800); const sw = p.locator('.gst-sw[data-p="petunjuk"]'); ok(await sw.getAttribute("aria-checked") === "false", "sakelar mati"); await sw.click(); await p.evaluate(() => location.hash = "#/peta"); await p.waitForSelector(J); ok(true, "dinyalakan lagi: pop up kembali"); await p.context().close();

  p = await buka("#/pengaturan"); ok(await p.locator('.gst-sw[data-p="petunjuk"]').count() === 1, "Pengaturan dibuka langsung dari alamatnya"); await p.context().close();

  /* ---------- 5. panduan interaktif lebih dulu ---------- */
  p = await buka("#/", { "gl-tur": null }); await p.waitForTimeout(1200); ok(!await p.locator(J).count() && !(await kertas(p)).on, "panduan terbuka: petunjuk menunggu");
  await p.click('.tur-box [data-t="lewati"]'); await p.waitForTimeout(900); k = await kertas(p); ok(k.on && /Mulai belajar/i.test(k.t), "setelah dilewati: panah ke Mulai belajar"); await p.context().close();

  ok(!err.length, "tanpa error: " + err.slice(0, 3).join(" | "));
  console.log(bad ? `${bad} dari ${n} GAGAL` : `SEMUA LULUS (${n})`, which, W); process.exit(bad ? 1 : 0);
})().catch(e => { console.log("GAGAL", e.message.split("\n").slice(0, 3).join(" ")); process.exit(1) });
