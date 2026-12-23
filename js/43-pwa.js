/* 2026-11-24: PWA. Mendaftarkan service worker (sw.js) supaya GrowthLab bisa dipasang sebagai aplikasi dan dibuka tanpa internet,
   lalu menyimpan tawaran pasang dari browser (Chrome, Edge, Android) untuk tombol "Pasang" di Pengaturan.
   Safari (iPhone, iPad, Mac) tidak punya tawaran itu; Pengaturan menampilkan langkah manualnya.
   2026-12-24: versi baru tidak lagi mengambil alih sendiri. Kalau halaman ini masih versi lama, pengguna diberi tahu dan memilih kapan
   memuat ulang. Kalau halamannya sudah versi baru, service worker baru langsung dipakai tanpa muat ulang. */
(() => {
  const ua = navigator.userAgent, V = (((document.currentScript || {}).src || "").match(/[?&]v=([^&]+)/) || [])[1] || "";
  const P = window.GLPWA = {
    prompt: null,
    onchange: null,
    standalone: matchMedia("(display-mode: standalone)").matches || navigator.standalone === true,
    ios: /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1),
    safari: /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|Android/.test(ua),
    async install() {
      const e = P.prompt; if (!e) return false;
      P.prompt = null; e.prompt();
      const r = await e.userChoice.catch(() => ({}));
      P.onchange && P.onchange();
      return r.outcome === "accepted";
    },
    /* kesiapan offline sungguhan, dibaca dari penanda yang ditulis sw.js sesudah semua file diunduh: {n, total} atau null */
    async siap() {
      try { const sc = new URL("./", location.href).pathname; for (const k of await caches.keys()) if (k.startsWith("gl:" + sc + ":")) { const r = await caches.match("./__siap", { cacheName: k }); if (r) return r.json() } } catch (e) {}
      return null;
    }
  };
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); P.prompt = e; P.onchange && P.onchange() });
  addEventListener("appinstalled", () => { P.prompt = null; P.standalone = true; P.onchange && P.onchange() });
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  const SW = navigator.serviceWorker; let mauMuat = false, periksa = Date.now();
  SW.addEventListener("controllerchange", () => { P.onchange && P.onchange(); if (mauMuat) location.reload() });
  function menunggu(w) {
    w.postMessage({ t: "pakai", v: V });   /* hanya dituruti bila versinya sama dengan halaman ini */
    setTimeout(() => { if (w.state !== "installed") return;
      GLKABAR.bar("versi", { teks: "Versi baru GrowthLab sudah siap. Progresmu tetap tersimpan.", aksi: ["Muat ulang", () => { if (w.state !== "installed") return location.reload();   /* sudah diaktifkan dari tab lain */ mauMuat = true; w.postMessage({ t: "pakai", v: null }) }] }) }, 1500);
  }
  addEventListener("load", () => SW.register("sw.js").then(r => {
    if (r.waiting && SW.controller) menunggu(r.waiting);
    r.addEventListener("updatefound", () => { const w = r.installing; w && w.addEventListener("statechange", () => { if (w.state === "installed" && SW.controller) menunggu(w); P.onchange && P.onchange() }) });
    /* tab yang dibiarkan terbuka lama: periksa versi baru saat dibuka lagi, paling sering sejam sekali */
    document.addEventListener("visibilitychange", () => { if (!document.hidden && navigator.onLine && Date.now() - periksa > 36e5) { periksa = Date.now(); r.update().catch(() => {}) } });
  }).catch(() => {}));
})();
