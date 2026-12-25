/* Aksesibilitas multimedia: kontrol video, versi teks, keadaan gagal dimuat, dan audit alternatif teks gambar di semua halaman.
   Pakai: BASE=http://localhost:8010/index.html node tests/t-media.js [chrome|webkit] [lebar] [tinggi] */
const { chromium, webkit } = require("playwright");
const [, , which = "chrome", W = "1280", H = "800"] = process.argv, BASE = process.env.BASE || "http://localhost:8010/index.html";
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("GAGAL", m) } };
(async () => {
  const b = await (which === "webkit" ? webkit : chromium).launch(which === "chrome" ? { channel: "chrome" } : {}), c = await b.newContext({ viewport: { width: +W, height: +H } }), p = await c.newPage(), err = [];
  p.setDefaultTimeout(9000); p.on("pageerror", e => err.push(e.message));
  await c.addInitScript(() => { (localStorage.setItem("gl-tur", '{"s":"selesai"}'), localStorage.setItem("gl-petunjuk", '{"mati":true}')); const a = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) a.push(i + "-" + j); localStorage.setItem("mer-done", JSON.stringify(a)) });
  await p.goto(BASE + "#/"); await p.waitForFunction(() => window.GLVID && !document.getElementById("zpre"));
  const ke = async r => { await p.evaluate(r => location.hash = r, r); await p.waitForTimeout(450) };

  /* ---------- 1. semua halaman: video punya versi teks dan kontrol, gambar punya alternatif teks ---------- */
  const R = ["#/", "#/tujuan", "#/peta", "#/course", "#/latihan", "#/progres", "#/e-learning", "#/petunjuk", "#/glosarium", "#/referensi", "#/faq", "#/kontak", "#/tentang", "#/privacy", "#/terms", "#/pengaturan", ...[0, 1, 2].flatMap(i => [0, 1, 2, 3, 4].map(j => `#/lesson/${i}-${j}`))];
  for (const r of R) {
    await ke(r); const x = await p.evaluate(() => {
      const V = document.querySelector("[data-v]:not([hidden])"), vis = e => e.getClientRects().length && !e.closest("[aria-hidden=true]"), nm = e => e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || (e.querySelector && e.querySelector("title"));
      return { video: [...V.querySelectorAll("video")].filter(v => vis(v)).map(v => ({ n: GLVID.nama(v), teks: !!GLVID.TEKS[GLVID.nama(v)], k: (v.closest("#cart") || v.parentNode).nextElementSibling?.querySelectorAll(".vbt").length, lab: !!nm(v) })),
        img: [...V.querySelectorAll("img")].filter(i => vis(i) && !i.hasAttribute("alt")).length,
        svg: [...V.querySelectorAll("svg")].filter(s => vis(s) && !nm(s) && !s.closest("button,a,summary,label,[role=img]")).map(s => s.parentElement.className || s.parentElement.tagName),
        tombol: [...document.querySelectorAll("button,a[href]")].filter(e => vis(e) && getComputedStyle(e).visibility !== "hidden" && !(e.textContent || "").trim() && !nm(e) && !e.title).map(e => e.outerHTML.slice(0, 90)) } });
    ok(x.video.every(v => v.teks && v.k === 3 && v.lab), r + " video tanpa versi teks/kontrol/label: " + JSON.stringify(x.video)); ok(!x.img, r + " gambar tanpa alt"); ok(!x.svg.length, r + " svg tanpa label: " + x.svg.slice(0, 4)); ok(!x.tombol.length, r + " tombol tanpa nama: " + x.tombol.slice(0, 2));
  }

  /* ---------- 2. kontrol video ---------- */
  await ke("#/tujuan"); await p.locator("#pg details.rb-vid summary").first().click(); const keVideo = () => p.evaluate(() => document.querySelector("#pg .promo-v").scrollIntoView({ block: "center" })); await keVideo(); await p.waitForTimeout(900); /* video dilipat di "Tonton video tentang halaman ini" */ const v = f => p.evaluate(f), S = 'document.querySelector("#pg .promo-v")'; await p.waitForFunction(() => document.querySelector("#pg .promo-v").readyState > 1);
  ok(await v(`GLVID.TEKS.tujuan.every(([t])=>t<${S}.duration)`), "waktu versi teks di dalam durasi");
  const main = p.locator("#pg .vctl .vbt").first(), laju = p.locator("#pg .vlj"), tk = p.locator("#pg .vtk");
  if (await v(S + ".paused")) await main.click(); await p.waitForFunction(() => !document.querySelector("#pg .promo-v").paused); await main.focus(); await p.keyboard.press("Enter"); ok(await v(S + ".paused"), "jeda lewat keyboard");
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); await keVideo(); await p.waitForTimeout(400); ok(await v(S + ".paused"), "jeda bertahan setelah digulir"); ok(/Putar/.test(await main.getAttribute("aria-label")), "label ikut berubah");
  await laju.click(); ok(await v(S + ".playbackRate") === 1.25 && /1,25x/.test(await laju.innerText()), "kecepatan 1,25");
  const t0 = await v(S + ".currentTime"); await laju.focus(); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(150); ok(Math.abs(await v(S + ".currentTime") - t0 - 5) < .6, "panah kanan maju 5 detik");
  ok(!await p.locator("#pg .vvol").isVisible(), "volume disembunyikan saat bisu"); await p.locator("#pg .promo-snd[aria-pressed]").click(); await p.waitForTimeout(300); ok(await p.locator("#pg .vvol").isVisible(), "volume tampil saat bersuara");
  await p.locator("#pg .vvol").fill("30"); ok(Math.abs(await v(S + ".volume") - .3) < .01 && await v("GLP.get().volume") === 30, "volume 30 tersimpan");
  ok(await tk.getAttribute("aria-expanded") === "false" && !await p.locator("#pg .vteks").isVisible(), "versi teks tertutup di awal"); await tk.click(); ok(await p.locator("#pg .vteks").isVisible(), "versi teks terbuka"); ok(/tidak punya narasi/.test(await p.locator("#pg .vteks").innerText()), "keterangan tanpa narasi");
  await p.locator("#pg .vteks [data-t]").nth(2).click(); await p.waitForTimeout(200); ok(await v(S + ".currentTime") >= 11.9, "lompat ke waktu"); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "tidak luber");

  /* ---------- 3. video gagal dimuat, lalu pulih ---------- */
  await c.route("**/peta.mp4", r => r.abort()); await ke("#/peta"); const bukaVideo = () => p.evaluate(() => document.querySelectorAll("#pg details.rb-vid").forEach(d => d.open = true)); await bukaVideo(); await p.waitForSelector("#pg .vgagal"); ok(/belum bisa dimuat/.test(await p.locator(".vgagal").innerText()), "pesan gagal"); await c.unroute("**/peta.mp4");
  await p.click("#pg .vgagal button"); await p.waitForFunction(() => !document.querySelector("#pg .vgagal") && document.querySelector("#pg .promo-v").readyState > 0); ok(true, "");
  /* pengaturan "Buka versi teks video" */
  await p.evaluate(() => GLP.set({ transcript: true })); await ke("#/petunjuk"); await bukaVideo(); await p.waitForTimeout(400); ok(await p.locator("#pg .vteks:visible").count() === 2, "pengaturan membuka versi teks");
  const e2 = err.filter(e => !/interrupted|aborted/i.test(e)); ok(!e2.length, "error: " + e2.join(" | ")); console.log(bad ? `${bad} GAGAL dari ${n}` : `SEMUA LOLOS (${n})`); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log("GAGAL berhenti:", e.message.slice(0, 400)); process.exit(1) });
