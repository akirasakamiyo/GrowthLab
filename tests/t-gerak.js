/* Sistem gerak: transisi halaman, isi masuk, mode gerakan di Pengaturan, gulir, dan kelancaran frame.
   Pakai: BASE=http://localhost:8010/index.html node tests/t-gerak.js [chrome|webkit] [lebar] [tinggi] */
const { chromium, webkit } = require("playwright");
const [, , which = "chrome", W = "1280", H = "800"] = process.argv, BASE = process.env.BASE || "http://localhost:8010/index.html";
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("GAGAL", m) } };
(async () => {
  const b = await (which === "webkit" ? webkit : chromium).launch(which === "chrome" ? { channel: "chrome" } : {});
  const buka = async (o = {}, pref) => {
    const ctx = await b.newContext({ viewport: { width: +W, height: +H }, ...o }), p = await ctx.newPage(); p.setDefaultTimeout(8000); p.err = [];
    p.on("pageerror", e => p.err.push(e.message)); p.on("console", m => m.type() === "error" && p.err.push(m.text()));
    await ctx.addInitScript(x => { try { localStorage.getItem("gl-tur") || (localStorage.setItem("gl-tur", '{"s":"selesai"}'), localStorage.setItem("gl-petunjuk", '{"mati":true}')); x && !localStorage.getItem("gl-pref") && localStorage.setItem("gl-pref", x) } catch (e) {} }, pref && JSON.stringify(pref));
    await p.goto(BASE + "#/"); await p.waitForFunction(() => !document.getElementById("zpre")); await p.waitForTimeout(500); return p;
  };
  /* pindah halaman sambil mencatat tiap frame */
  const pindah = (p, r) => p.evaluate(async r => {
    const f = [], sb = document.querySelector("#sbn"), x0 = sb && sb.getBoundingClientRect().left, t0 = performance.now(); let t1 = t0, selesai = 0, geser = 0, mulai = 0;
    location.hash = r;
    await new Promise(res => (function g(t) { f.push(t - t1); t1 = t; if (sb && sb.getBoundingClientRect().left !== x0) geser = 1; const a = GLTR.aktif(); if (a) mulai = 1; if (mulai && !a && !selesai) selesai = t - t0; t - t0 < 900 ? requestAnimationFrame(g) : res() })(t0));
    const v = document.querySelector("[data-v]:not([hidden])"), hilang = [...v.querySelectorAll(".rv,.st")].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.top < innerHeight && q.bottom > 0 && getComputedStyle(e).opacity < .99 }).length;
    f.shift(); return { selesai, geser, hilang, lambat: f.filter(x => x > 50).length, maks: Math.max(...f), y: scrollY, luber: document.documentElement.scrollWidth > innerWidth, buka: v.dataset.v };
  }, r);

  /* ---------- 1. seimbang (bawaan) ---------- */
  let p = await buka(), lama = [];
  ok(await p.evaluate(() => GLGERAK.mode()) === "seimbang" && await p.evaluate(() => document.documentElement.dataset.gerak) === "seimbang", "bawaan seimbang");
  ok(!await p.evaluate(() => window.Lenis || window.ScrollTrigger || document.querySelector(".gltr,#curtain")), "tidak ada sisa tirai, pixel, Lenis, atau ScrollTrigger");
  for (const r of ["#/course", "#/lesson/0-0", "#/latihan", "#/peta", "#/pengaturan", "#/e-learning", "#/tentang", "#/faq", "#/"]) {
    const x = await pindah(p, r); lama.push(x.selesai);
    ok(x.selesai > 150 && x.selesai < 750, `${r} selesai ${Math.round(x.selesai)} ms`); ok(!x.geser, r + " sidebar tetap di tempat"); ok(!x.hilang, `${r} ${x.hilang} isi masih tersembunyi setelah 0,9 detik`); ok(!x.luber, r + " tidak meluap"); ok(x.y === 0, r + " mulai dari atas");
    if (x.lambat) console.log(`  ${r}: ${x.lambat} frame > 50 ms (terlama ${Math.round(x.maks)} ms)`);
  }
  console.log("  lama pindah halaman (ms):", lama.map(Math.round).join(", "));
  await p.evaluate(() => { location.hash = "#/course"; setTimeout(() => location.hash = "#/faq", 40); setTimeout(() => location.hash = "#/latihan", 180); setTimeout(() => location.hash = "#/peta", 300) }); await p.waitForTimeout(1200);
  ok(/peta/i.test(await p.title()) && !await p.evaluate(() => GLTR.aktif()) && await p.evaluate(() => getComputedStyle(document.querySelector("[data-v=page]")).opacity) === "1", "pindah beruntun berakhir di tujuan terakhir");
  await p.goBack(); await p.waitForTimeout(700); ok(/latihan/i.test(await p.title()), "tombol Kembali browser");
  /* gulir: tidak ada isi yang baru muncul saat digulir, dan gulir tidak terkunci setelah pindah halaman */
  await p.evaluate(() => location.hash = "#/peta"); await p.waitForTimeout(250); await p.evaluate(() => scrollBy(0, 500)); await p.waitForTimeout(100);
  ok(await p.evaluate(() => scrollY) > 300, "bisa langsung digulir setelah pindah halaman");
  ok(await p.evaluate(() => [...document.querySelectorAll("[data-v]:not([hidden]) :is(.rv,.st)")].every(e => /\b(in|in2)\b/.test(e.className))), "isi di bawah layar sudah siap dibaca");
  if (+W > 760) { await p.evaluate(() => scrollTo(0, 0)); await p.keyboard.press("End"); await p.waitForTimeout(900); ok(await p.evaluate(() => scrollY) > 400, "keyboard End menggulir") }
  /* XP: angka naik lalu tepat di nilai akhir */
  const xp = await p.evaluate(async () => { const s = document.createElement("span"), v = []; GLGERAK.angka(s, 10, 60); const t = performance.now(); while (performance.now() - t < 800) { v.push(+s.textContent); await new Promise(requestAnimationFrame) } return v });
  ok(xp.some(x => x > 10 && x < 60) && xp.at(-1) === 60, "angka naik halus sampai nilai akhir");

  /* ---------- 2. Pengaturan ---------- */
  await p.evaluate(() => location.hash = "#/pengaturan"); await p.waitForTimeout(900);
  const pilih = v => p.locator(`[data-p="gerak"][data-val="${v}"]`).click();
  ok(await p.locator('[data-p="gerak"][aria-checked="true"]').getAttribute("data-val") === "seimbang", "pilihan menunjukkan Seimbang");
  await pilih("penuh"); await p.waitForTimeout(200); ok(await p.evaluate(() => GLGERAK.penuh()), "Penuh berlaku tanpa muat ulang");
  await p.reload(); await p.waitForFunction(() => !document.getElementById("zpre")); await p.waitForTimeout(900); ok(await p.evaluate(() => GLGERAK.mode()) === "penuh", "Penuh bertahan setelah muat ulang");
  const pn = await pindah(p, "#/peta"); ok(!pn.hilang, "Penuh: isi tampil"); await p.evaluate(() => location.hash = "#/pengaturan"); await p.waitForTimeout(900);
  await p.locator('[data-p="labi"]').click(); await p.waitForTimeout(150); ok(await p.evaluate(() => document.documentElement.classList.contains("gl-labi-diam") && [...document.querySelectorAll(".labi")].every(e => getComputedStyle(e).animationName === "none")), "Animasi Labi mati"); await p.locator('[data-p="labi"]').click();
  await pilih("dikurangi"); await p.waitForTimeout(400); await p.waitForFunction(() => window.GLGERAK && !document.getElementById("zpre")); await p.waitForTimeout(900);
  const jalan = () => p.evaluate(() => document.getAnimations().filter(a => a.playState === "running" && a.effect.getComputedTiming().iterations === Infinity && a.effect.getComputedTiming().duration > 1).length);
  ok(await p.evaluate(() => GLGERAK.mode()) === "dikurangi", "Dikurangi berlaku setelah muat ulang otomatis");
  await p.evaluate(() => location.hash = "#/peta"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !GLTR.aktif() && [...document.querySelectorAll("[data-v]:not([hidden]) .rv")].every(e => getComputedStyle(e).opacity === "1")), "Dikurangi: halaman langsung tampil"); ok(await jalan() === 0, "Dikurangi: tidak ada animasi berulang");
  ok(!p.err.length, "console bersih: " + p.err.slice(0, 3).join(" | ")); await p.context().close();

  /* ---------- 3. preferensi perangkat dan setelan lama ---------- */
  p = await buka({ reducedMotion: "reduce" }, { gerak: "penuh" }); ok(await p.evaluate(() => GLGERAK.mode()) === "dikurangi", "prefers-reduced-motion menang atas pilihan Penuh"); await p.context().close();
  p = await buka({}, { motion: true }); ok(await p.evaluate(() => GLGERAK.mode()) === "dikurangi", "setelan lama Kurangi gerakan terbawa"); await p.context().close();
  await b.close(); console.log(`[gerak ${which} ${W} ${H}] ${bad ? bad + " masalah dari " + n : "SEMUA LOLOS (" + n + ")"}`); process.exit(bad ? 1 : 0);
})();
