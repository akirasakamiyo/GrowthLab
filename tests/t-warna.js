/* Mode warna (Pengaturan > Aksesibilitas Warna): pratinjau, simpan, batal, reset, kontras WCAG, dan jarak warna setelah simulasi buta warna.
   Pakai: BASE=http://localhost:8010/index.html node tests/t-warna.js [chrome|webkit] [lebar] [tinggi] */
const { chromium, webkit } = require("playwright");
const [, , which = "chrome", W = "1280", H = "800"] = process.argv, BASE = process.env.BASE || "http://localhost:8010/index.html";
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("GAGAL", m) } };

/* ---------- warna ---------- */
const rgb = s => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const lum = c => { const [r, g, b] = c.map(lin); return .2126 * r + .7152 * g + .0722 * b };
const kontras = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) };
/* matriks simulasi Machado dkk. (2009), keparahan 1,0, di ruang RGB linear */
const CVD = { protanopia: [[.152286, 1.052583, -.204868], [.114503, .786281, .099216], [-.003882, -.048116, 1.051998]], deuteranopia: [[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.01182, .04294, .968881]], tritanopia: [[1.255528, -.076749, -.178779], [-.078411, .930809, .147602], [.004733, .691367, .3039]] };
const lab = l => { const [r, g, b] = l, f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; const x = f((.4124 * r + .3576 * g + .1805 * b) / .95047), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)] };
const lihat = (c, m) => { const l = c.map(lin); return lab(m ? CVD[m].map(r => Math.max(0, Math.min(1, r[0] * l[0] + r[1] * l[1] + r[2] * l[2]))) : l) };
const jarak = (a, b, m) => { const x = lihat(a, m), y = lihat(b, m); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) };

(async () => {
  const b = await (which === "webkit" ? webkit : chromium).launch(which === "chrome" ? { channel: "chrome" } : {});
  const ctx = await b.newContext({ viewport: { width: +W, height: +H } });
  await ctx.addInitScript(() => { try { localStorage.getItem("gl-tur") || (localStorage.setItem("gl-tur", '{"s":"selesai"}'), localStorage.setItem("gl-petunjuk", '{"mati":true}')) } catch (e) {} });
  const p = await ctx.newPage(), err = []; p.setDefaultTimeout(8000);
  p.on("pageerror", e => err.push(e.message)); p.on("console", m => m.type() === "error" && err.push(m.text()));
  const attr = () => p.evaluate(() => document.documentElement.dataset.warna || "default");
  const simpan = () => p.evaluate(() => (JSON.parse(localStorage.getItem("gl-pref") || "{}").warna) || "default");
  await p.goto(BASE + "#/pengaturan"); await p.waitForSelector('[name="gl-warna"]', { state: "attached" }); await p.waitForTimeout(1500);

  /* ---------- 1. alur pengaturan ---------- */
  ok(await attr() === "default", "awal Default");
  ok(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--st-ok").trim() === ""), "Default tidak mengisi token palet");
  ok(await p.locator('[name="gl-warna"]').count() === 5, "lima mode");
  ok(await p.locator("#st-w-ok").isDisabled() && await p.locator("#st-w-def").isDisabled(), "tombol nonaktif saat tidak ada perubahan");
  const k0 = await p.evaluate(() => getComputedStyle(document.querySelector(".gsw-s.ok")).borderTopColor);
  await p.locator('.gsw-c:has([value="protanopia"])').click(); await p.waitForTimeout(600);
  ok(await attr() === "protanopia" && await simpan() === "default", "memilih kartu = pratinjau, belum tersimpan");
  ok(k0 !== await p.evaluate(() => getComputedStyle(document.querySelector(".gsw-s.ok")).borderTopColor), "contoh berubah tanpa muat ulang");
  ok(await p.locator("#st-w-t").isVisible(), "penanda belum disimpan");
  await p.evaluate(() => { location.hash = "#/faq" }); await p.waitForTimeout(1500);
  ok(await attr() === "default", "keluar tanpa Terapkan membatalkan pratinjau");
  await p.evaluate(() => { location.hash = "#/pengaturan" }); await p.waitForTimeout(1800);
  await p.locator('[value="default"][name="gl-warna"]').focus(); await p.keyboard.press("ArrowDown"); await p.keyboard.press("ArrowDown"); await p.waitForTimeout(200);
  ok(await attr() === "deuteranopia", "panah keyboard memindahkan pilihan");
  await p.locator("#st-w-ok").focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  ok(await simpan() === "deuteranopia" && (await p.locator("#st-w-now").textContent()) === "Deuteranopia", "Terapkan menyimpan dan indikator berganti");
  await p.evaluate(() => { location.hash = "#/course" }); await p.waitForTimeout(1400); ok(await attr() === "deuteranopia", "berlaku di halaman lain");
  await p.reload(); await p.waitForTimeout(1500); ok(await attr() === "deuteranopia", "bertahan setelah muat ulang");
  await p.evaluate(() => GLP.set({ theme: "dark" })); ok(await attr() === "deuteranopia" && await p.evaluate(() => GLP.dark()), "tidak bentrok dengan tema gelap"); await p.evaluate(() => GLP.set({ theme: "light" }));
  await p.evaluate(() => { location.hash = "#/pengaturan" }); await p.waitForTimeout(1800);
  await p.locator("#st-w-def").click(); await p.waitForTimeout(300); ok(await attr() === "default" && await simpan() === "default", "Kembalikan ke Default");
  await p.evaluate(() => localStorage.setItem("gl-pref", '{"contrast":true}')); await p.reload(); await p.waitForTimeout(1200);
  ok(await attr() === "kontras" && await p.evaluate(() => document.documentElement.classList.contains("gl-hc")), "setelan Kontras tinggi lama ikut terbawa");

  /* ---------- 2. kontras dan jarak warna pada komponen asli ---------- */
  const uji = async (w, tema) => {
    await p.evaluate(([w, t]) => GLP.set({ warna: w, theme: t }), [w, tema]);
    const R = await p.evaluate(async () => {
      const box = document.createElement("div"); box.id = "uji-w"; box.style.cssText = "position:fixed;left:0;top:0;width:600px;transition:none";
      box.innerHTML = `<style>#uji-w *{transition:none!important}</style><button class="opt ok"><b>A</b><span>x</span></button><button class="opt no"><b>A</b><span>x</span></button><div class="qfb"><div class="good">x</div><div class="bad">x</div></div>
        <button class="lab-opt ok">x</button><button class="lab-opt no">x</button><div class="lab-fb good">x</div><div class="lab-fb bad">x</div><button class="uj-opt ok"><b>A</b><span>x</span></button><button class="uj-opt no"><b>A</b><span>x</span></button>
        <div class="uj-fb"><p class="good">x</p><p class="bad">x</p><p class="mid">x</p></div><button class="gq-o ok"><b>A</b>x</button><button class="gq-o no"><b>A</b>x</button><span class="badge ok">x</span><span class="badge no">x</span>
        <span class="gsw-s ok">x</span><span class="gsw-s no">x</span><span class="gsw-s wa">x</span><span class="gsw-s in">x</span>`;
      document.body.append(box); await new Promise(r => setTimeout(r, 500));
      const bg = el => { for (; el; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor, m = c.match(/[\d.]+/g).map(Number); if (m.length < 4 || m[3] > .9) return c } return "rgb(255,255,255)" };
      const out = [...box.querySelectorAll(".opt,.opt b,.qfb>div,.lab-opt,.lab-fb,.uj-opt,.uj-opt b,.uj-fb p,.gq-o,.badge,.gsw-s")].map(e => [e.tagName + "." + e.className + "<" + e.parentElement.className, getComputedStyle(e).color, bg(e)]);
      const f = s => getComputedStyle(box.querySelector(s)), sil = [f(".opt.ok b").backgroundColor, f(".opt.no b").backgroundColor], tanda = [getComputedStyle(box.querySelector(".opt.ok"), "::after").content, getComputedStyle(box.querySelector(".opt.no"), "::after").content];
      const kartu = bg(box.querySelector(".opt.ok")), kartuNo = bg(box.querySelector(".opt.no")); const gq = [f(".gq-o.ok").backgroundColor, f(".gq-o.no").backgroundColor]; box.remove(); return { out, sil, tanda, kartu, kartuNo, gq };
    });
    const [a, c] = R.sil.map(rgb);
    if (w !== "default") {   /* palet asli tidak diubah (permintaan), jadi hanya mode yang wajib lolos di sini */
      R.out.forEach(([nm, f, g]) => { const k = kontras(rgb(f), rgb(g)); ok(k >= 4.5, `${w}/${tema} teks ${nm}: ${k.toFixed(2)}`) });
      ok(kontras(a, rgb(R.kartu)) >= 3 && kontras(c, rgb(R.kartuNo)) >= 3, `${w}/${tema} tepi status terhadap kartu: ${kontras(a, rgb(R.kartu)).toFixed(2)} dan ${kontras(c, rgb(R.kartuNo)).toFixed(2)}`);
    }
    ok(/✓/.test(R.tanda[0]) && /✕/.test(R.tanda[1]), `${w}/${tema} tanda selain warna`);
    if (CVD[w]) { const d = jarak(a, c, w), e = jarak(rgb(R.gq[0]), rgb(R.gq[1]), w); ok(d >= 40 && e >= 40, `${w}/${tema} benar vs salah setelah simulasi: ${d.toFixed(0)}, ${e.toFixed(0)}`); console.log(`  ${w}/${tema}: jarak benar-salah ${d.toFixed(0)} (Default di mata yang sama: ${jarak([15, 138, 95], [200, 50, 58], w).toFixed(0)})`) }
  };
  for (const w of ["default", "protanopia", "deuteranopia", "tritanopia", "kontras"]) for (const t of ["light", "dark"]) await uji(w, t);

  /* ---------- 3. tidak ada luapan di halaman utama ---------- */
  for (const r of ["#/pengaturan", "#/latihan", "#/lesson/0-0"]) { await p.evaluate(r => { location.hash = r }, r); await p.waitForTimeout(1300); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), r + " tidak meluap") }
  ok(!err.length, "console bersih: " + err.slice(0, 3).join(" | "));
  await b.close(); console.log(`[warna ${which} ${W} ${H}] ${bad ? bad + " masalah dari " + n : "SEMUA LOLOS (" + n + ")"}`); process.exit(bad ? 1 : 0);
})();
