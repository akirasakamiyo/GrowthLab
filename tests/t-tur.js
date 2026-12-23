// Panduan interaktif: node tests/t-tur.js [chrome|webkit] [lebar] [tinggi] [reduce] [dark] [selesai]
const { chromium, webkit } = require("playwright");
const BASE = process.env.BASE || "http://localhost:8000/index.html", SHOT = process.env.SHOT || "";
const A = process.argv.slice(2), which = A[0] || "chrome", W = +(A[1] || 1280), H = +(A[2] || 800), RM = A.includes("reduce"), DARK = A.includes("dark"), FULL = A.includes("selesai");
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("GAGAL", m) } };
(async () => {
  const b = await (which === "webkit" ? webkit : chromium).launch(which === "chrome" ? { channel: "chrome" } : {});
  const ctx = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: RM ? "reduce" : "no-preference", hasTouch: W < 600 });
  if (DARK) await ctx.addInitScript(() => localStorage.getItem("gl-pref") || localStorage.setItem("gl-pref", '{"theme":"dark"}'));
  if (FULL) await ctx.addInitScript(() => localStorage.getItem("mer-done") || localStorage.setItem("mer-done", JSON.stringify([0, 1, 2].flatMap(i => [0, 1, 2, 3, 4].map(j => i + "-" + j)))));
  const p = await ctx.newPage(), errs = []; p.setDefaultTimeout(8000);
  p.on("pageerror", e => errs.push(e.message));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|WebGL/.test(m.text())) errs.push(m.text()) });
  const fase = f => p.waitForFunction(f => window.GLTUR && GLTUR.fase === f, f, { timeout: 15000 });
  const siap = i => p.waitForFunction(i => GLTUR.langkah === i && document.querySelector(".tur-kartu.on") && !document.querySelector(".tur.sibuk"), i, { timeout: 9000 }).then(() => p.waitForTimeout(RM ? 60 : 380));
  const key = k => p.keyboard.press(k);
  const N = await (async () => { await p.goto(BASE + "#/"); await fase("sambut"); return p.evaluate(() => GLTUR_LANGKAH.length) })();
  if (SHOT) { await p.waitForTimeout(600); await p.screenshot({ path: `${SHOT}-00.png` }) }
  const done0 = await p.evaluate(() => localStorage.getItem("mer-done"));
  /* satu langkah: kartu utuh di layar, tidak menutupi sorotan, sorotan tepat di target */
  const cek = async i => {
    const r = await p.evaluate(i => {
      const S = GLTUR_LANGKAH[i], q = s => document.querySelector(s).getBoundingClientRect(), k = q(".tur-kartu"), c = q(".tur-cincin");
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.right > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[hidden]") };
      const t = S.target.map(([s]) => [...document.querySelectorAll(s)].find(vis)).find(Boolean), tr = t && t.getBoundingClientRect();
      const ix = Math.min(k.right, c.right) - Math.max(k.left, c.left), iy = Math.min(k.bottom, c.bottom) - Math.max(k.top, c.top), kd = document.querySelector(".tur-kartu");
      window.__cek = [k.toJSON(), c.toJSON(), tr && tr.toJSON()]; return { id: S.id, ada: !!t, dalam: k.left >= 0 && k.top >= 0 && k.right <= innerWidth + .5 && k.bottom <= innerHeight + .5, tumpuk: ix > 1 && iy > 1, cincin: document.querySelector(".tur-cincin").style.opacity === "1",
        tepat: tr && c.top <= tr.top + 1 && c.left <= Math.max(5, tr.left + 1) && c.top > -1 && c.bottom <= innerHeight + 1, isi: kd.scrollHeight <= kd.clientHeight + 24, no: document.querySelector(".tur-no").textContent, fokus: kd.contains(document.activeElement), sw: document.documentElement.scrollWidth <= innerWidth + 1 || GLTUR_LANGKAH[i].rute === "#/" };
    }, i);
    ok(r.ada, r.id + ": target ada"); ok(r.dalam, r.id + ": kartu di dalam layar"); ok(!r.tumpuk, r.id + ": kartu tidak menutupi sorotan"); ok(r.cincin && r.tepat, r.id + ": sorotan tepat di target"); ok(r.no === `${i + 1}/${N}`, r.id + ": nomor " + r.no); if (r.tumpuk || !r.tepat) console.log(await p.evaluate(() => JSON.stringify(window.__cek))); ok(r.fokus, r.id + ": fokus di kartu"); ok(r.sw, r.id + ": tanpa gulir samping");
    if (SHOT) await p.screenshot({ path: `${SHOT}-${String(i + 1).padStart(2, "0")}.png` });
  };
  await p.click('[data-t="mulai"]');
  for (let i = 0; i < N; i++) {
    await siap(i).catch(async () => { ok(false, "langkah " + i + " tidak muncul"); });
    await cek(i);
    if (i === 4) { await p.click('[data-t="balik"]'); await siap(3); await cek(3); await key("ArrowRight"); await siap(4) }        // Kembali, lalu panah kanan
    if (i === 6) { await p.reload(); await fase("jalan"); await siap(6); await cek(6) }                                         // muat ulang melanjutkan langkah yang sama
    if (i === 8) {                                                                                                              // gulir: sorotan tetap menempel
      await p.evaluate(() => scrollBy(0, 60)); await p.waitForTimeout(250);
      const d = await p.evaluate(() => Math.abs(document.querySelector(".tur-cincin").getBoundingClientRect().top + 8 - document.querySelector(".lx-tabs2").getBoundingClientRect().top)); ok(d < 1.5, "sorotan mengikuti gulir, selisih " + d);
      await p.goBack(); await siap(7); await p.goForward(); await siap(8);                                                       // tombol Kembali browser
    }
    if (i === 9) { await p.setViewportSize({ width: W < 700 ? 820 : 390, height: 780 }); await p.waitForTimeout(500); const v = await p.evaluate(() => { const k = document.querySelector(".tur-kartu").getBoundingClientRect(); return k.left >= 0 && k.top >= 0 && k.right <= innerWidth && k.bottom <= innerHeight }); ok(v, "ubah ukuran: kartu di dalam layar"); await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(400) }
    const ketuk = await p.$(".tur.ketuk");
    if (ketuk) { const c = await p.evaluate(() => { const r = document.querySelector(".tur-cincin").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }); await p.mouse.click(...c) }
    else await p.click('[data-t="lanjut"]');
  }
  await fase("selesai"); await p.waitForTimeout(500); if (SHOT) await p.screenshot({ path: `${SHOT}-99.png` });
  await p.click('[data-t="belajar"]'); await p.waitForFunction(() => location.hash === "#/tujuan" && !document.querySelector(".tur")); ok(true, "");
  ok(await p.evaluate(() => localStorage.getItem("mer-done")) === done0, "progres belajar tidak berubah");
  /* selesai: tidak muncul lagi, bisa dibuka dari Pengaturan dan Petunjuk */
  await p.goto(BASE + "?u=1#/"); await p.waitForFunction(() => !document.getElementById("zpre")); await p.waitForTimeout(700); ok(await p.evaluate(() => GLTUR.fase) === "mati", "tidak muncul lagi setelah selesai");
  for (const r of ["#/pengaturan", "#/petunjuk"]) { await p.evaluate(r => location.hash = r, r); await p.waitForTimeout(1900); await p.evaluate(() => document.querySelector("#pg [data-tur]").click()); await fase("sambut"); await key("Escape"); await fase("mati"); ok(true, "") }
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem("gl-tur")).s) === "lewati", "lewati tersimpan");
  /* target hilang: tidak macet, kartu di tengah */
  await p.evaluate(() => { GLTUR_LANGKAH[1].target = [["#tidak-ada"]]; GLTUR.mulai(0) }); await siap(0); await key("Enter"); await siap(1);
  ok(await p.evaluate(() => document.querySelector(".tur-kartu").dataset.sisi) === "tengah", "target hilang: kartu di tengah");
  /* halaman di luar panduan: jeda, lalu bisa dilanjutkan */
  await p.evaluate(() => location.hash = "#/glosarium"); await fase("mati"); await p.waitForTimeout(1500); await p.evaluate(() => GLTUR.buka()); ok(await p.$('[data-t="lanjutkan"]'), "jeda bisa dilanjutkan");
  await p.click('.tur-box [data-t="lewati"]'); await fase("mati"); await p.waitForTimeout(400); ok(!(await p.$(".tur")), "elemen dibersihkan");
  ok(!errs.length, "console: " + errs.slice(0, 5).join(" | "));
  console.log(`[tur ${A.join(" ") || which}] ` + (bad ? `${bad} masalah dari ${n}` : `SEMUA LOLOS (${n})`)); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error("CRASH", A.join(" "), String(e.stack).split("\n").filter(x => !/^\s*-/.test(x)).slice(0, 6).join("\n")); process.exit(2) });
