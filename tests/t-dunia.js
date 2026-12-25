/* Tampilan Dunia Pixel: peta di Beranda, sidebar, bilah bawah di HP, kepala halaman, dan daftar pelajaran.
   Pemakaian: BASE=http://localhost:8010/index.html node tests/t-dunia.js [chrome|webkit] */
const { chromium, webkit } = require("playwright");
const BASE = process.env.BASE || "http://localhost:8010/index.html", M = process.argv[2] || "chrome";
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log("GAGAL", t) } };
(async () => {
  const b = M === "webkit" ? await webkit.launch() : await chromium.launch({ channel: "chrome" }), err = [];
  const buka = async (w, h, k, hash = "", o = {}) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, ...o }), p = await c.newPage(); p.on("pageerror", e => err.push(e.message));
    await p.addInitScript(k => { if (sessionStorage.getItem("uji")) return; sessionStorage.setItem("uji", "1"); localStorage.setItem("gl-tur", '{"s":"selesai"}'); localStorage.setItem("gl-petunjuk", '{"mati":true}'); localStorage.setItem("gl-ord", '"2"'); localStorage.setItem("mer-done", JSON.stringify([...Array(k)].map((_, i) => (i / 5 | 0) + "-" + i % 5))) }, k);
    await p.goto(BASE + hash); await p.waitForFunction(() => window.GLPETA && window.RB && !document.querySelector("#intro:not([hidden])"), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500); return p;
  };
  const tabrak = (p, x, y) => p.evaluate(([x, y]) => { const r = s => document.querySelector(s).getBoundingClientRect(), a = r(x), b = r(y); return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom }, [x, y]);
  await Promise.all([[1440, 900], [1280, 720], [1366, 768], [820, 1180], [390, 844], [360, 740]].map(async ([w, h]) => {
    for (const k of [0, 3, 15]) {
      const p = await buka(w, h, k), t = `${w}x${h} progres ${k}: `;
      const x = await p.evaluate(() => ({ titik: document.querySelectorAll(".pt").length, ok: document.querySelectorAll(".pt.ok").length, skr: document.querySelectorAll(".pt.skr").length, kc: document.querySelectorAll(".pt.kc").length, daftar: document.querySelectorAll("#rb-list li").length, luber: document.documentElement.scrollWidth - innerWidth, h1: [...document.querySelectorAll("h1")].filter(e => e.getClientRects().length).length, cta: document.querySelector(".rb-cta").getBoundingClientRect().bottom, bawah: getComputedStyle(document.querySelector(".rb-bawah")).display, gambar: (() => { const c = document.querySelector(".rb-cv"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; return new Set([...Array(200)].map((_, i) => { const j = (i * 997 % (d.length / 4)) * 4; return d[j] + "," + d[j + 1] + "," + d[j + 2] })).size })() }));
      ok(x.titik === 15 && x.daftar === 15, t + "15 titik dan 15 baris daftar"); ok(x.ok === k && x.skr === (k < 15 ? 1 : 0) && x.kc === Math.max(0, 14 - k), t + `status titik ${JSON.stringify(x)}`);
      ok(x.luber <= 0, t + "tidak meluber"); ok(x.h1 === 1, t + "satu judul utama"); ok(x.cta < h - (w < 761 ? 70 : 0), t + "tombol utama terlihat tanpa menggulir"); ok(x.gambar > 8, t + "peta tergambar"); ok((x.bawah !== "none") === w < 761, t + "bilah bawah hanya di HP");
      if (k < 15) ok(!await tabrak(p, ".rb-cta", ".pt-tip.tetap"), t + "tanda Kamu di sini tidak tertutup tombol");
      await p.context().close();
    }
  }));
  /* laptop: titik, keyboard, titik terkunci, daftar, chat */
  let p = await buka(1440, 900, 3);
  await p.focus(".pt.skr"); await p.keyboard.press("ArrowLeft"); ok(await p.evaluate(() => document.activeElement.dataset.n) === "2", "panah kiri pindah titik");
  await p.evaluate(() => document.querySelector(".pt.kc").click()); await p.waitForTimeout(300); ok(/Problem Solving/.test(await p.locator("#toast").innerText()), "titik terkunci menjelaskan syaratnya");
  await p.click(".rb-turun"); await p.waitForTimeout(900); ok(await p.evaluate(() => document.activeElement.id) === "rb-daftar", "Lihat sebagai daftar memindah fokus");
  await p.evaluate(() => scrollTo(0, 0)); await p.click("#chatfab"); await p.waitForTimeout(600); ok(await p.evaluate(() => [...document.querySelectorAll("#chat,.chat")].some(e => e.getClientRects().length && getComputedStyle(e).visibility === "visible")), "chat terbuka dari sidebar");
  await p.context().close(); p = await buka(1440, 900, 3); await p.click(".pt.skr"); await p.waitForTimeout(900); ok(p.url().endsWith("#/lesson/0-3"), "titik sekarang membuka pelajaran");
  await p.evaluate(() => document.querySelector("#mark").click()); await p.waitForTimeout(700); await p.evaluate(() => location.hash = "#/"); await p.waitForTimeout(1500); ok(await p.locator(".pt.ok").count() === 4, "peta ikut berubah setelah pelajaran selesai");
  /* sidebar */
  for (const [s, u] of [["tujuan", "#/tujuan"], ["peta", "#/peta"], ["course", "#/course"], ["latihan", "#/latihan"], ["progres", "#/progres"], ["pengaturan", "#/pengaturan"]]) { await p.locator(`.sbn [data-sk="${s}"]`).first().click(); await p.waitForTimeout(700); ok(p.url().endsWith(u), "sidebar " + s) }
  await p.goto(BASE + "#/alamat-salah"); await p.waitForTimeout(900); ok(!/undefined/.test(await p.locator("#pg").innerText()), "halaman tidak ditemukan tanpa kata undefined"); await p.context().close();
  /* HP: bilah bawah */
  p = await buka(390, 844, 3); for (const u of ["#/course", "#/latihan", "#/progres", "#/"]) { await p.click(`.rb-bawah a[href="${u}"]`); await p.waitForTimeout(800); ok(p.url().endsWith(u), "bilah bawah " + u) }
  await p.click(".rb-bawah button"); await p.waitForTimeout(700); ok(await p.evaluate(() => { const r = document.querySelector(".sbn").getBoundingClientRect(); return r.right > 100 && r.left < 20 }), "Menu membuka sidebar");
  await p.keyboard.press("Escape"); await p.waitForTimeout(600); await p.evaluate(() => toast("Pesan uji")); await p.waitForTimeout(500); ok(!await tabrak(p, "#toast", ".rb-bawah"), "pesan singkat tidak menutupi bilah bawah"); await p.context().close();
  /* latihan layar penuh benar-benar menutup seluruh layar */
  for (const [w, h] of [[390, 844], [1280, 720]]) for (const [r, nama] of [["dnd", "Pasangkan jebakan"], ["sim", ""]]) {
    p = await buka(w, h, 15, "#/latihan/" + r); await p.evaluate(x => [...document.querySelectorAll("#ltp button")].find(e => e.getClientRects().length && (x ? e.textContent.includes(x) : /main|mulai/i.test(e.textContent))).click(), nama);
    if (r === "sim") { await p.waitForTimeout(700); const l = p.locator("text=Lewati, main sekarang"); if (await l.count()) await l.click() }
    await p.waitForTimeout(1800); const k = await p.evaluate(() => { const a = document.querySelector("#ltp").getBoundingClientRect(); return [a.left, a.top, innerWidth - a.right, innerHeight - a.bottom].map(Math.round).join() }); ok(k === "0,0,0,0", `${r} ${w}: layar penuh tanpa celah (${k})`); await p.context().close();
  }
  /* gerakan dikurangi: peta diam */
  p = await buka(1280, 800, 3, "", { reducedMotion: "reduce" }); const g = () => p.evaluate(() => document.querySelector(".rb-cv").toDataURL()); const a = await g(); await p.waitForTimeout(900); ok(a === await g(), "peta diam saat gerakan dikurangi");
  ok(!err.length, "error halaman: " + err.join(" | ")); console.log(bad ? `${bad} GAGAL dari ${n}` : `SEMUA LOLOS (${n}) ${M}`); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log("GAGAL berhenti:", e.message.slice(0, 400)); process.exit(1) });
