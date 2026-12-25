/* 2026-11-24: service worker PWA. GrowthLab bisa dipasang sebagai aplikasi dan dibuka tanpa internet.
   tools/build-pages.sh mengganti e0afcd7 dengan commit dan membuat precache.json (daftar file yang diunduh saat pemasangan).
   - Halaman: ambil dari jaringan dulu, kalau gagal pakai salinan tersimpan.
   - File lain dari situs ini: salinan tersimpan dulu (nama css/js memuat ?v=<commit>, jadi selalu versi yang cocok).
   - Video (.mp4) dan permintaan ke server lain tidak disimpan; video butuh internet.
   Saat dijalankan dari folder sumber (e0afcd7 belum diganti), semua permintaan lewat jaringan dulu supaya perubahan langsung terlihat.
   2026-11-24 (versi beku): salinan versi lama ada di versi/<nama>/ dengan service worker sendiri (tools/bekukan-versi.sh).
   Karena itu nama cache memuat scope, setiap service worker hanya membaca dan menghapus cache miliknya,
   dan service worker utama tidak melayani alamat di bawah versi/. */
const V = "e0afcd7", DEV = V === "__" + "V__";
const SC = new URL(self.registration.scope).pathname;          /* mis. /GrowthLab/ atau /GrowthLab/versi/pertemuan-12/ */
const UTAMA = !/\/versi\/[^/]+\/$/.test(SC);
const P = "gl:" + SC + ":", C = P + V;
/* "gl-<commit>" = nama cache sebelum versi beku ada; hanya service worker utama yang membersihkannya */
const milik = k => k.startsWith(P) || (UTAMA && k.startsWith("gl-"));

self.addEventListener("install", e => e.waitUntil((async () => {
  const lain = []; for (const k of await caches.keys()) if (k !== C && milik(k)) lain.push(k);
  const c = await caches.open(C), gagal = [];
  let L = [], daftar = DEV;
  try { const r = await fetch("precache.json", { cache: "no-store" }); if (r.ok) { L = await r.json(); daftar = true } } catch (er) {}
  let n = 0;
  await Promise.all(["./", ...L].map(u => c.add(new Request(u, { cache: "reload" })).then(() => n++, () => gagal.push(u))));
  /* pemasangan dibatalkan (browser mencobanya lagi nanti) bila daftar file tidak terunduh, atau bila masih ada salinan lama yang utuh
     sedangkan halaman, css, js, atau font versi baru tidak lengkap. Gambar yang gagal saja tidak membatalkan. */
  if (!daftar || (!DEV && lain.length && gagal.some(u => !/\.(jpe?g|png|webp|avif|gif|svg)(\?|$)/i.test(u)))) { await caches.delete(C); throw new Error("precache belum lengkap") }
  /* 2026-12-24: penanda siap offline, dibaca GLPWA.siap() untuk status di Pengaturan */
  await c.put("./__siap", new Response(JSON.stringify({ n, total: L.length + 1 }), { headers: { "content-type": "application/json" } }));
  /* versi baru menunggu sampai dipakai lewat pesan "pakai" atau semua tab ditutup, supaya halaman yang sedang dibuka tidak kehilangan file versinya.
     Pengecualian: service worker lama tanpa penanda menyimpan halaman baru di cache lama, jadi langsung digantikan. */
  let lama = false;
  for (const k of lain) if (!(await caches.match("./__siap", { cacheName: k }))) lama = true;
  if (lama || DEV) await self.skipWaiting();
})()));
self.addEventListener("message", e => { const d = e.data || {}; if (d.t === "pakai" && (d.v === null || d.v === V)) self.skipWaiting() });

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (milik(k) && k !== C) await caches.delete(k);
  await self.clients.claim();
})()));

const simpan = async (req, res) => { if (res && res.ok && res.type === "basic" && (DEV || await caches.has(C))) (await caches.open(C)).put(req, res.clone()).catch(() => {}); return res };
/* tidak memakai caches.open: service worker yang sudah digantikan tidak boleh membuat ulang cache kosong miliknya */
const cari = req => caches.match(req, { cacheName: C });

self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== "GET" || u.origin !== location.origin || q.headers.has("range") || /\.mp4$/i.test(u.pathname) || u.pathname.endsWith("/sw.js")) return;
  if (!u.pathname.startsWith(SC) || (UTAMA && u.pathname.startsWith(SC + "versi/"))) return;   /* milik versi lain */
  if (q.mode === "navigate") {
    /* halaman hanya disimpan bila belum ada salinannya: salinan offline harus tetap sepasang dengan file css/js versi cache ini */
    e.respondWith(fetch(q).then(async r => (await cari(new Request("./"))) && !DEV ? r : simpan(new Request("./"), r)).catch(async () => (await cari(new Request("./"))) || Response.error()));
    return;
  }
  e.respondWith((async () => {
    const lama = await cari(q);
    if (lama && !DEV) return lama;
    try { return await simpan(q, await fetch(q)) } catch (er) { return lama || Response.error() }
  })());
});
