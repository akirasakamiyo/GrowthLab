/* ==================================================================
   PANDUAN INTERAKTIF ala tutorial game (2026-12-24): layar sambutan, sorotan per langkah, layar selesai.
   Isi langkah: js/47-tur-data.js. Gaya: css/33-tur.css. Tanpa pustaka luar, jadi tetap jalan offline.

   Fase: mati -> sambut -> jalan -> selesai -> mati.
   Status di localStorage "gl-tur": { s: "jalan" | "selesai" | "lewati", id: langkah terakhir }.
   Penanda sessionStorage "gl-tur-aktif" ada selama panduan terbuka, sehingga muat ulang melanjutkan langkah yang sama.
   Sambutan otomatis hanya muncul sekali, saat Beranda dibuka dan belum ada status.

   Satu putaran requestAnimationFrame berjalan selama panduan terbuka: menjaga sorotan dan kartu tetap menempel
   pada target (gulir, ubah ukuran, target digambar ulang) dan memeriksa semua penantian (janji()), jadi tidak ada timer lepas.
   Listener dipasang lewat AbortController dan dilepas sekaligus saat panduan ditutup.

   API: GLTUR.buka() layar sambutan, GLTUR.mulai(i) mulai dari langkah ke-i, GLTUR.tutup().
   Tombol mana pun dengan atribut data-tur membuka panduan.
   ================================================================== */
window.GLTUR = (() => {
  const L = window.GLTUR_LANGKAH || [], KUNCI = "gl-tur", AKTIF = "gl-tur-aktif";
  const TEPI = 12, JARAK = 20, SEMPIT = 640;                 /* jarak ke tepi layar, jarak kartu ke sorotan, batas layar HP */
  const T_SOROT = 480, T_KELUAR = 170, T_CARI = 2600;        /* ms: sorotan berpindah, kartu keluar, batas mencari target */
  const diam = () => !!(window.GLP && GLP.reduced());
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const batas = (v, a, b) => Math.max(a, Math.min(v, Math.max(a, b)));
  const kabari = m => { try { toast(m) } catch (e) {} };
  const PANAH = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M9 3l5 5-5 5"/></svg>';

  /* ---------- penyimpanan ---------- */
  let bisaSimpan = true;
  const baca = () => { try { const d = JSON.parse(localStorage.getItem(KUNCI) || "null"); return d && typeof d === "object" ? d : null } catch (e) { return null } };
  const simpan = (s, id) => { try { localStorage.setItem(KUNCI, JSON.stringify({ s, id })) } catch (e) { bisaSimpan = false } };
  const tandaiSesi = on => { try { on ? sessionStorage.setItem(AKTIF, "1") : sessionStorage.removeItem(AKTIF) } catch (e) {} };
  const sesiAktif = () => { try { return sessionStorage.getItem(AKTIF) === "1" } catch (e) { return false } };
  const terakhir = () => { const d = baca(); return d && d.s === "jalan" ? L.findIndex(x => x.id === d.id) : -1 };
  try { localStorage.setItem(KUNCI + "-t", "1"); localStorage.removeItem(KUNCI + "-t") } catch (e) { bisaSimpan = false }

  /* ---------- keadaan ---------- */
  let fase = "mati", ke = 0, giliran = 0, sibuk = false;
  let akar = null, el = {}, lepas = null, raf = 0, pemicu = null, ruteSendiri = null;
  let sasaran = null, ajakan = "", kotak = null, tween = null, sisi = "", jejak = "", tunggu = [];

  /* ---------- rute ---------- */
  const hash = () => location.hash && location.hash !== "#" ? location.hash : "#/";
  const cocok = (x, h = hash()) => x.di ? x.di.test(h) : x.rute === h;
  /* langkah untuk halaman yang dibuka pengguna sendiri (tombol Kembali browser): yang terdekat ke belakang, lalu ke depan */
  const langkahDi = h => { for (let d = 0; d < L.length; d++) { if (L[ke - d] && cocok(L[ke - d], h)) return ke - d; if (L[ke + d] && cocok(L[ke + d], h)) return ke + d } return -1 };

  /* ---------- target ---------- */
  const terlihat = e => {
    const r = e.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && r.right > 0 && r.left < innerWidth && getComputedStyle(e).visibility !== "hidden" && !e.closest("[hidden]");
  };
  const cari = x => {
    for (const [s, a] of x.target) { let e = null; try { e = [...document.querySelectorAll(s)].find(terlihat) } catch (_) {} if (e) return { e, a: a || "" } }
    return null;
  };
  const menempel = e => { for (let n = e; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).position === "fixed") return true; return false };
  /* kotak sorotan: elemen + ruang; target yang sangat tinggi hanya disorot bagian atasnya supaya kartu tetap punya tempat */
  const diSamping = r => innerWidth > SEMPIT && /kanan|kiri/.test(L[ke].posisi) && r.right + 2 * JARAK + el.kartu.offsetWidth <= innerWidth - TEPI;
  const ukur = () => {
    if (!sasaran) return null;
    const r = sasaran.getBoundingClientRect(), [a, b, c, d] = L[ke].ruang || [8, 8, 8, 8];
    const x = Math.max(4, r.left - d), y = r.top - a, kn = Math.min(innerWidth - 4, r.right + b);
    const penuh = r.height + a + c, sisa = innerHeight - el.kartu.offsetHeight - JARAK - 2 * TEPI;
    const maks = menempel(sasaran) ? innerHeight - y - 4 : diSamping(r) ? innerHeight * .8 : Math.max(56, Math.min(innerHeight * .46, sisa));
    return { x, y, w: Math.max(0, kn - x), h: Math.min(penuh, maks) };
  };

  /* ---------- putaran utama ---------- */
  /* janji(syarat, ms): selesai true saat syarat terpenuhi, false saat batas waktu lewat atau langkahnya sudah diganti */
  const janji = (syarat, ms) => new Promise(ok => tunggu.push({ syarat, ok, g: giliran, habis: performance.now() + ms }));
  const jeda = ms => { const t = performance.now() + ms; return janji(() => performance.now() >= t, ms + 1000) };
  const halus = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const campur = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t });
  const titik = k => ({ x: k.x + k.w / 2, y: k.y + k.h / 2, w: 0, h: 0 });

  function putar(now) {
    raf = requestAnimationFrame(putar);
    tunggu = tunggu.filter(j => {
      let ya = false; const batal = j.g !== giliran;
      if (!batal) try { ya = !!j.syarat() } catch (e) {}
      if (!ya && !batal && now < j.habis) return true;
      j.ok(ya); return false;
    });
    if (fase !== "jalan") return;
    /* target hilang atau diganti elemen baru (halaman digambar ulang, sidebar berubah jadi menu HP): cari lagi */
    if (sasaran && !sibuk && !(sasaran.isConnected && terlihat(sasaran))) pasang(cari(L[ke]));
    const tuju = tween && tween.tutup ? tween.dari && titik(tween.dari) : ukur();
    if (tween) {
      const t = Math.min(1, (now - tween.t0) / tween.lama);
      if (tuju) kotak = campur(tween.dari || titik(tuju), tuju, halus(t));
      if (t >= 1) { if (tween.tutup) kotak = null; tween = null }
    } else if (!sibuk || sasaran) kotak = tuju;
    gambar();
    if (!sibuk) taruh();
  }

  /* lubang memakai clip-path: bagian yang bolong juga tembus klik, jadi target yang boleh diketuk tetap bisa diketuk */
  function gambar() {
    const k = kotak, W = innerWidth, H = innerHeight;
    const kunci = k ? [k.x, k.y, k.w, k.h].map(v => v.toFixed(1)).join() + "," + W + "," + H : "-";
    if (kunci === jejak) return; jejak = kunci;
    if (!k || k.w < 1 || k.h < 1) { el.gelap.style.clipPath = "none"; el.cincin.style.opacity = "0"; return }
    const { x, y, w, h } = k, r = Math.min(16, w / 2, h / 2);
    el.gelap.style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0ZM${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z")`;
    Object.assign(el.cincin.style, { opacity: "1", transform: `translate(${x}px,${y}px)`, width: w + "px", height: h + "px", borderRadius: r + "px" });
  }

  /* ---------- letak kartu ---------- */
  let jejakKartu = "";
  function taruh() {
    const K = el.kartu, bw = K.offsetWidth, bh = K.offsetHeight, W = innerWidth, H = innerHeight, k = kotak;
    let x, y, s = "tengah", p = 0;
    if (!k || !sasaran) { x = (W - bw) / 2; y = (H - bh) / 2 }
    else {
      const muat = { kanan: k.x + k.w + JARAK + bw <= W - TEPI, kiri: k.x - JARAK - bw >= TEPI, bawah: k.y + k.h + JARAK + bh <= H - TEPI, atas: k.y - JARAK - bh >= TEPI };
      const urut = [sisi, L[ke].posisi, "atas", "bawah", "kanan", "kiri"].filter(v => v && v !== "tengah" && !(W <= SEMPIT && /kanan|kiri/.test(v)));
      s = urut.find(v => muat[v]) || (H - k.y - k.h > k.y ? "bawah" : "atas");
      if (/kanan|kiri/.test(s)) { x = s === "kanan" ? k.x + k.w + JARAK : k.x - JARAK - bw; y = k.y + Math.min(k.h, H - k.y) / 2 - bh / 2 }
      else { x = k.x + k.w / 2 - bw / 2; y = s === "bawah" ? k.y + k.h + JARAK : k.y - JARAK - bh }
    }
    x = batas(x, TEPI, W - bw - TEPI); y = batas(y, TEPI, H - bh - TEPI);
    if (k && s !== "tengah") p = /kanan|kiri/.test(s) ? batas(k.y + k.h / 2 - y, 26, bh - 26) : batas(k.x + k.w / 2 - x, 26, bw - 26);
    const kunci = [x.toFixed(1), y.toFixed(1), s, p.toFixed(1)].join();
    if (kunci === jejakKartu) return; jejakKartu = kunci; sisi = s;
    K.style.left = x + "px"; K.style.top = y + "px"; K.dataset.sisi = s; K.style.setProperty("--p", p + "px");
  }

  /* gulir supaya target dan kartu terlihat bersamaan; mengembalikan true bila halaman perlu bergerak */
  function gulir(x) {
    let y;
    if (!sasaran) return false;
    else if (menempel(sasaran)) { if (!x.puncak) return false; y = 0 }
    else {
      const k = ukur(), bh = el.kartu.offsetHeight, samping = diSamping(sasaran.getBoundingClientRect());
      const blok = k.h + (samping ? 0 : JARAK + bh), atasKartu = !samping && x.posisi !== "bawah";
      /* di HP bar atas menutupi tepi layar, jadi target ditaruh di bawahnya; kartu boleh menimpa bar itu */
      const nav = document.querySelector("header.nav"), bar = nav && terlihat(nav) ? Math.max(0, nav.getBoundingClientRect().bottom) : 0;
      const tengah = (innerHeight - blok) / 2, mulai = atasKartu ? Math.max(TEPI, tengah) + bh + JARAK : batas(tengah, Math.min(bar, innerHeight - blok - TEPI), innerHeight);
      y = scrollY + k.y - mulai;
    }
    y = batas(y, 0, document.documentElement.scrollHeight - innerHeight);
    if (Math.abs(y - scrollY) < 6) return false;
    try { window.__lenis ? __lenis.scrollTo(y, { duration: .65, immediate: diam(), force: true }) : scrollTo({ top: y, behavior: diam() ? "auto" : "smooth" }) } catch (e) { scrollTo(0, y) }
    return true;
  }

  /* ---------- tampilan langkah ---------- */
  function pasang(h) { sasaran = h ? h.e : null; const a = h ? h.a : ""; if (a !== ajakan) { ajakan = a; tulisAjakan() } }
  function tulisAjakan() {
    el.ajak.hidden = !ajakan; el.ajak.lastElementChild.textContent = ajakan;
    akar.classList.toggle("ketuk", !!ajakan);
  }
  function tulis(x) {
    const n = ke + 1, N = L.length;
    el.no.textContent = `${n}/${N}`; el.judul.textContent = x.judul; el.isi.textContent = x.isi;
    el.bar.setAttribute("aria-valuenow", n); el.bar.setAttribute("aria-valuetext", `Langkah ${n} dari ${N}`);
    [...el.bar.children].forEach((b, i) => b.classList.toggle("on", i < n));
    el.balik.disabled = ke === 0; el.lanjut.firstChild.textContent = n === N ? "Selesai " : "Lanjut ";
    el.siar.textContent = `Langkah ${n} dari ${N}. ${x.judul}. ${x.isi}`;
  }

  async function langkah(i) {
    const x = L[i]; if (!x) return;
    const g = ++giliran, usang = () => g !== giliran || fase !== "jalan";
    sibuk = true; akar.classList.add("sibuk"); el.kartu.classList.remove("on");
    ke = i; simpan("jalan", x.id); tandaiSesi(true);
    if (!diam()) await jeda(T_KELUAR); if (usang()) return;

    if (!cocok(x)) {
      tween = kotak && !diam() ? { dari: kotak, t0: performance.now(), lama: 220, tutup: true } : null; if (!tween) kotak = null;
      sasaran = null; ruteSendiri = x.rute; location.hash = x.rute;
      await janji(() => ruteSendiri === null, 1500); if (usang()) return;
      ruteSendiri = null;
    }
    /* tunggu tirai transisi terbuka dan Lenis aktif lagi (js/17-motion.js menghentikannya 650 ms saat pindah halaman) */
    await janji(() => !(window.GLTR && GLTR.aktif && GLTR.aktif()) && !(window.__lenis && __lenis.isStopped), 3000); if (usang()) return;
    let h = null; await janji(() => h = cari(x), T_CARI); if (usang()) return;

    const dari = kotak; tween = null; sisi = ""; pasang(h); tulis(x);
    if (!h) kotak = null;                                      /* target tidak ada: kartu tampil di tengah tanpa sorotan */
    if (gulir(x)) {
      /* selama menggulir, sorotan langsung bergerak menuju target. Tinggi halaman masih bisa berubah setelah pindah halaman
         (gambar, animasi masuk), jadi posisinya diperiksa ulang setelah gulir berhenti, paling banyak tiga kali */
      if (h && !diam()) tween = { dari, t0: performance.now(), lama: 700 };
      for (let n = 0; n < 3; n++) {
        let y0 = -1, sama = 0; await janji(() => { sama = scrollY === y0 ? sama + 1 : 0; y0 = scrollY; return sama > 5 }, 1600); if (usang()) return;
        if (!gulir(x)) break;
      }
    } else if (h && !diam()) tween = { dari, t0: performance.now(), lama: T_SOROT };
    if (tween) { await janji(() => !tween, 1200); if (usang()) return }

    sibuk = false; jejakKartu = ""; akar.classList.remove("sibuk"); taruh();
    el.kartu.classList.add("on"); el.lanjut.focus({ preventScroll: true });
  }

  const maju = () => { if (fase !== "jalan" || sibuk) return; ke >= L.length - 1 ? tamat() : langkah(ke + 1) };
  const mundur = () => { if (fase === "jalan" && !sibuk && ke > 0) langkah(ke - 1) };
  function lewati() { simpan("lewati", (L[ke] || {}).id); tutup(); kabari("Panduan ditutup. Buka lagi lewat Pengaturan atau halaman Petunjuk.") }

  /* ---------- kerangka ---------- */
  function bangun() {
    if (akar) return;
    akar = document.createElement("div"); akar.className = "tur"; akar.setAttribute("data-lenis-prevent-touch", "");
    akar.innerHTML = `<div class="tur-gelap"></div><div class="tur-cincin" aria-hidden="true"></div>
      <section class="tur-kartu" role="dialog" aria-modal="true" aria-labelledby="tur-j" aria-describedby="tur-i">
        <i class="tur-ujung" aria-hidden="true"></i>
        <div class="tur-atas"><span class="labi idle" aria-hidden="true"></span><span class="tur-no" id="tur-n"></span><button type="button" class="tur-lewat" data-t="lewati">Lewati panduan</button></div>
        <div class="tur-bar" role="progressbar" aria-label="Progres panduan" aria-valuemin="1" aria-valuemax="${L.length}">${L.map((_, i) => `<i style="--i:${i}"></i>`).join("")}</div>
        <h2 id="tur-j"></h2><p id="tur-i"></p>
        <p class="tur-ajak" hidden><i aria-hidden="true"></i><span></span></p>
        <div class="tur-nav"><button type="button" class="btn" data-t="balik">Kembali</button><button type="button" class="btn p" data-t="lanjut">Lanjut ${PANAH}</button></div>
      </section><div class="tur-modal"></div><p class="tur-siar" aria-live="polite"></p>`;
    document.body.appendChild(akar);
    const q = s => akar.querySelector(s);
    el = { gelap: q(".tur-gelap"), cincin: q(".tur-cincin"), kartu: q(".tur-kartu"), no: q(".tur-no"), bar: q(".tur-bar"), judul: q("#tur-j"), isi: q("#tur-i"), ajak: q(".tur-ajak"), balik: q('[data-t="balik"]'), lanjut: q('[data-t="lanjut"]'), modal: q(".tur-modal"), siar: q(".tur-siar") };
    lepas = new AbortController(); const o = { signal: lepas.signal }, tangkap = { signal: lepas.signal, capture: true };
    akar.addEventListener("click", klik, o);
    addEventListener("click", klikTarget, tangkap);
    addEventListener("keydown", tombol, tangkap);
    addEventListener("hashchange", pindah, o);
    ["wheel", "touchmove"].forEach(t => akar.addEventListener(t, e => { if (fase !== "jalan" && !e.target.closest(".tur-box")) e.preventDefault() }, { signal: lepas.signal, passive: false }));
    jejak = jejakKartu = ""; kotak = tween = sasaran = null; ajakan = "";
    raf = requestAnimationFrame(putar);
  }
  function ganti(f) { fase = f; akar.dataset.fase = f; akar.classList.toggle("diam", diam()) }

  function tutup() {
    if (fase === "mati") return;
    const a = akar, b = pemicu; fase = "mati"; giliran++; sibuk = false; ruteSendiri = null; tandaiSesi(false);
    cancelAnimationFrame(raf); lepas.abort(); tunggu.splice(0).forEach(j => j.ok(false));
    akar = null; el = {}; sasaran = kotak = tween = pemicu = null;
    /* elemen dibuang setelah memudar; transisi 0 ms tidak mengirim peristiwa, jadi mode kurangi gerak langsung dibuang */
    a.classList.add("tutup");
    if (diam() || document.hidden) a.remove(); else Promise.all(a.getAnimations().map(n => n.finished)).catch(() => {}).then(() => a.remove());
    if (b && b.isConnected) b.focus({ preventScroll: true });
  }

  /* ---------- layar sambutan dan selesai ---------- */
  function modal(isi) {
    el.modal.innerHTML = `<div class="tur-box" role="dialog" aria-modal="true" aria-labelledby="tur-mj" aria-describedby="tur-mi">${isi}</div>`;
    const b = el.modal.querySelector(".btn.p"); b && b.focus({ preventScroll: true });
  }
  function buka() {
    if (!L.length || fase !== "mati") return;
    pemicu = document.activeElement !== document.body ? document.activeElement : null;
    bangun(); ganti("sambut");
    const t = terakhir();
    modal(`<span class="labi happy" aria-hidden="true"></span>
      <h2 id="tur-mj">Halo, aku Labi!</h2>
      <p id="tur-mi">${t > 0 ? `Panduanmu berhenti di langkah ${t + 1} dari ${L.length}. Mau dilanjutkan?` : `Baru pertama di sini? Aku tunjukkan cara memakai GrowthLab dalam ${L.length} langkah singkat, sekitar satu menit.`}</p>
      <div class="tur-aksi">${t > 0
        ? `<button type="button" class="btn p" data-t="lanjutkan">Lanjutkan panduan ${PANAH}</button><button type="button" class="btn" data-t="mulai">Ulang dari awal</button>`
        : `<button type="button" class="btn p" data-t="mulai">Mulai Panduan ${PANAH}</button>`}
      <button type="button" class="tur-lewat" data-t="lewati">Lewati, aku jelajah sendiri</button></div>`);
  }
  function mulai(i = 0) {
    if (!L.length) return; bangun(); el.modal.innerHTML = ""; ganti("jalan"); langkah(batas(i, 0, L.length - 1));
  }
  function tamat() {
    giliran++; sibuk = false; simpan("selesai"); tandaiSesi(false);
    el.kartu.classList.remove("on"); kotak = tween = sasaran = null; gambar(); ganti("selesai");
    const W = ["#ffd23f", "#2b55ff", "#ff6b3d", "#14b8a6", "#fff"];
    /* serpihan kotak pixel menyebar melingkar; sudut dan jaraknya dihitung dari urutan supaya merata */
    const pix = diam() ? "" : Array.from({ length: 28 }, (_, i) => { const s = i / 28 * 6.283, r = 150 + i * 67 % 130; return `<i style="--x:${Math.round(Math.cos(s) * r * 1.25)}px;--y:${Math.round(Math.sin(s) * r)}px;--c:${W[i % 5]};--u:${8 + i % 3 * 4}px;--d:${i % 4 * 45}ms"></i>` }).join("");
    modal(`<div class="tur-pix" aria-hidden="true">${pix}</div><span class="labi happy" aria-hidden="true"></span>
      <h2 id="tur-mj">Panduan selesai!</h2>
      <div class="tur-bar penuh" aria-hidden="true">${L.map((_, i) => `<i class="on" style="--i:${i}"></i>`).join("")}</div>
      <p id="tur-mi">${L.length} dari ${L.length} langkah beres. Sekarang kamu sudah tahu jalannya, saatnya buka pelajaran pertama.</p>
      <div class="tur-aksi"><button type="button" class="btn p" data-t="belajar">Mulai Belajar ${PANAH}</button><button type="button" class="tur-lewat" data-t="tutup">Tutup</button></div>`);
  }

  /* ---------- masukan pengguna ---------- */
  const AKSI = { lanjut: maju, balik: mundur, lewati, mulai: () => mulai(0), lanjutkan: () => mulai(Math.max(0, terakhir())), tutup, belajar: () => { pemicu = null; tutup(); location.hash = "#/course" } };
  function klik(e) {
    const b = e.target.closest("[data-t]"); if (b) { AKSI[b.dataset.t](); return }
    /* klik di luar kartu: kartu bergoyang sedikit supaya pengguna tahu harus melihat ke mana */
    if (fase === "jalan" && !sibuk && !e.target.closest(".tur-kartu") && !diam()) el.kartu.animate([{ translate: "0" }, { translate: "-6px" }, { translate: "5px" }, { translate: "0" }], { duration: 260 });
  }
  /* mengetuk target yang disorot = Lanjut; aksi asli elemennya ditahan karena perpindahan halaman diatur panduan */
  function klikTarget(e) {
    if (fase !== "jalan" || akar.contains(e.target)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (ajakan && !sibuk && sasaran && sasaran.contains(e.target)) maju();
  }
  function tombol(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, tahan = () => { e.preventDefault(); e.stopImmediatePropagation() };
    if (k === "Escape") { tahan(); fase === "selesai" ? tutup() : lewati(); return }
    if (k === "Tab") {
      const f = [...akar.querySelectorAll(fase === "jalan" ? ".tur-kartu button:not(:disabled)" : ".tur-box button")]; tahan(); if (!f.length || sibuk) return;
      const i = f.indexOf(document.activeElement); f[i < 0 ? 0 : (i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); return;
    }
    if (fase === "jalan" && (k === "ArrowRight" || k === "ArrowLeft")) { tahan(); k === "ArrowRight" ? maju() : mundur(); return }
    if ((k === "Enter" || k === " ") && !akar.contains(document.activeElement)) { tahan(); if (fase === "jalan" && k === "Enter") maju() }
  }
  function pindah() {
    if (fase !== "jalan") { if (fase !== "mati") tutup(); return }
    if (ruteSendiri !== null && hash() === ruteSendiri) { ruteSendiri = null; return }
    const i = langkahDi(hash());
    if (i >= 0) { langkah(i); return }
    /* halaman di luar panduan: jeda, langkah terakhir tetap tersimpan */
    tutup(); kabari("Panduan dijeda. Lanjutkan lewat Pengaturan atau halaman Petunjuk.");
  }

  /* ---------- pembukaan otomatis ---------- */
  document.addEventListener("click", e => { const b = e.target.closest("[data-tur]"); if (b) { e.preventDefault(); buka() } });
  function awal() {
    const d = baca(), t = terakhir();
    if (sesiAktif() && t >= 0) { ke = t; const i = langkahDi(hash()); if (i >= 0) { mulai(i); return } tandaiSesi(false); return }
    if (!d && bisaSimpan && hash() === "#/") buka();
  }
  const pre = document.getElementById("zpre");
  if (!pre) awal();
  else { const m = new MutationObserver(() => { if (!document.getElementById("zpre")) { m.disconnect(); awal() } }); m.observe(document.body, { childList: true }) }

  return { buka, mulai, tutup, get fase() { return fase }, get langkah() { return ke } };
})();
