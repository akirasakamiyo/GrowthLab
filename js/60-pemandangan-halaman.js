/* Alat tampilan opsi 2: pita pemandangan di kepala halaman, mesin latihan, dan koleksi benda pelajaran. Tidak mengubah data atau aturan. */
window.RB = (() => {
  const D = GLDUNIA, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const PAL = { K: "#1b1740", W: "#ffffff", C: "#fff3d6", c: "#d9b98a", Y: "#ffd23f", y: "#d98a12", O: "#ff5a3c", o: "#a83220", T: "#1fb292", t: "#0b6e68", B: "#2b5cf0", b: "#8fc0ff", P: "#ff8ca5", N: "#0a1a6b", G: "#9caada" };
  /* 15 benda, satu per pelajaran: medali bintang, hati, awan cerah, puzzle, segelas air, wajah, baterai, tunas, matahari, balon kata, gir, kaca pembesar, bendera, buku, lampu */
  const BENDA = [
    [".KK......KK.", "KBBK....KBBK", ".KBBK..KBBK.", "..KBBKKBBK..", "...KKYYKK...", "..KYYYYYYK..", ".KYYYWWYYYK.", ".KYWWWWWWyK.", ".KYYWWWWYyK.", ".KYYWYYWyyK.", "..KYYYyyyK..", "...KKKKKK..."],
    ["............", "..KKK..KKK..", ".KOOOKKOOOK.", "KOWWOOOOOOoK", "KOWOOOOOOOoK", "KOOOOOOOOooK", "KOOOOOOOOooK", ".KOOOOOOooK.", "..KOOOOooK..", "...KOOooK...", "....KooK....", ".....KK....."],
    [".......Y....", "...Y..KKK..Y", ".....KYYYK..", "..KKKYYYYyK.", ".KWWWKYYYyK.", "KWWWWWKKyyK.", "KWWWWWWWKKK.", "KWWWWWWWWWK.", "KbWWWWWWWWWK", "KbbbWWWWWWbK", ".KbbbbbbbbK.", "..KKKKKKKK.."],
    ["....KKKK....", "....KTTK....", ".KKKKTTKKKK.", ".KTTTTTTTtK.", ".KTWTTTTTtKK", ".KTTTTTTTTTK", ".KTTTTTTTTtK", ".KTTTTTTTtKK", ".KTTTKKTTtK.", ".KTTtKKTttK.", ".KKKK..KKKK.", "............"],
    ["............", ".......KK...", "......KO....", ".KKKKKOKKKK.", ".KWWWWOWWbK.", ".KWWWWOWWbK.", ".KBbbbObbBK.", "..KbWbObBK..", "..KbWbbbBK..", "..KbbbbbBK..", "..KBBBBBBK..", "...KKKKKK..."],
    ["...KKKKKK...", "..KYYYYYYK..", ".KYYYYYYYyK.", "KYYKYYYYKYyK", "KYYKYYYYKYyK", "KYPYYYYYYPyK", "KYYYKYYKYYyK", "KYYYYKKYYyyK", ".KYYYYYYyyK.", "..KyyyyyyK..", "...KKKKKK...", "............"],
    ["............", "............", "KKKKKKKKKK..", "KWWWWWWWWK..", "KWTTWTTWWKKK", "KWTTWTTWWKGK", "KWTTWTTWWKGK", "KWTTWttWWKKK", "KWWWWWWWWK..", "KKKKKKKKKK..", "............", "............"],
    ["............", "..KKK..KKK..", ".KTTTKKTTTK.", ".KtTTTKTTtK.", "..KttTKTtK..", "...KKKtKK...", ".....KtK....", ".KKKKKtKKKK.", ".KoOOOOOOOK.", "..KoOOOOOK..", "..KooOOOOK..", "...KKKKKK..."],
    [".....YY.....", ".Y...YY...Y.", "..Y.KKKK.Y..", "...KYYYYK...", "..KYKYYKYK..", "YYKYYYYYYKYY", "YYKYKYYKYKYY", "..KYYKKYyK..", "...KyyyyK...", "..Y.KKKK.Y..", ".Y...YY...Y.", ".....YY....."],
    ["............", ".KKKKKKKKKK.", "KWWWWWWWWWWK", "KWWOOWWOOWWK", "KWWOOOOOOWWK", "KWWOOOOOOWWK", "KWWWOOOOWWWK", "KWWWWOOWWWWK", "KbbWWWWWWbbK", ".KKKWWKKKKK.", "...KWK......", "...KK......."],
    ["....KKKK....", ".KK.KGGK.KK.", "KGGKKGGKKGGK", "KGGGGGGGGGGK", ".KGGWKKGGGK.", "KKGGKKKKGGKK", "KGGGKKKKGGGK", "KKKGGKKGGKKK", ".KGGGGGGGGK.", "KGGKKGGKKGGK", ".KK.KGGK.KK.", "....KKKK...."],
    ["...KKKK.....", "..KbbbbK....", ".KbWWbbbK...", "KbWWbbbbbK..", "KbWbbbbbbK..", "KbbbbbbbbK..", ".KbbbbbbK...", "..KbbbbKK...", "...KKKKYYK..", ".......KYYK.", "........KyyK", ".........KK."],
    ["..KK........", "..KKKKKKKKK.", "..KOOOOOOOK.", "..KOOWWOOK..", "..KOOWWOK...", "..KOOOOOOK..", "..KooooooOK.", "..KKKKKKKKK.", "..KyK.......", "..KyK.......", ".KKKKK......", "KTTTTTK....."],
    ["............", ".KKKKKKKKK..", "KoOOOOOOOOK.", "KKOCCCCCOOK.", "KoOCKKKCOOK.", "KKOCCCCCOOK.", "KoOOOOOOOOK.", "KKOOOOOOOOK.", "KoOOOOOOOOK.", "KKOOOOOOOoK.", "KCCCCCCCCCK.", ".KKKKKKKKK.."],
    ["...KKKKKK...", "..KYYYYYYK..", ".KYWWYYYYyK.", "KYWYYYYYYyyK", "KYYYKYYKYyyK", "KYYYYKKYYyyK", ".KYYYKKYyyK.", "..KYYKKyyK..", "...KKKKKK...", "...KGGGGK...", "...KKKKKK...", "....KGGK...."]
  ];
  const cv = (P, cls) => { const c = P.canvas(); c.className = cls || ""; c.setAttribute("aria-hidden", "true"); return c };
  /* benda yang belum didapat: hanya siluetnya */
  const benda = (n, dapat) => { const P = new D.Px(14, 14); BENDA[n].forEach((r, j) => [...r].forEach((q, i) => { if (q !== ".") P.set(i + 1, j + 1, dapat ? PAL[q] : q === "K" ? "#8f9bc9" : "#c5cee8") })); return cv(P, "bd") };

  /* ---------- pita pemandangan ---------- */
  function pita(root) {
    $$("canvas[data-pita]", root).forEach(c => { if (c.dataset.ok) return; c.dataset.ok = 1; const k = c.dataset.pita, g = D.pita(+c.dataset.w, +c.dataset.h, k === "all" ? "all" : +k); c.width = g.width; c.height = g.height; const x = c.getContext("2d"); x.drawImage(g, 0, 0) });
  }
  /* kepala halaman: pemandangan di kanan yang larut ke warna navy di belakang judul, supaya judul selalu terbaca */
  function kepala(host, tema) {
    let c = $(":scope > .rb-pm", host); if (!c) { c = document.createElement("canvas"); c.className = "rb-pm"; c.setAttribute("aria-hidden", "true"); host.prepend(c) }
    const go = () => { const r = host.getBoundingClientRect(); if (!r.width) return; const hp = innerWidth < 761, s = 3, W = Math.ceil((hp ? r.width : r.width * .58) / s), H = Math.ceil((hp ? 138 : r.height) / s), t = W + "x" + H; if (c.dataset.u === t) return; c.dataset.u = t;
      const g = D.pita(W, H, tema), x = g.getContext("2d"), im = x.getImageData(0, 0, W, H), d = im.data, l = hp ? 0 : W * .46;
      for (let y = 0; y < H; y++) for (let a = 0; a < l; a++) if (D.by(a, y) + .5 > Math.pow(a / l, 1.15)) d[(y * W + a) * 4 + 3] = 0;
      if (hp) for (let y = H - 5; y < H; y++) for (let a = 0; a < W; a++) if (D.by(a, y) + .5 < (y - H + 6) / 6) d[(y * W + a) * 4 + 3] = 0;
      c.width = W; c.height = H; c.style.width = W * s + "px"; c.style.height = H * s + "px"; c.getContext("2d").putImageData(im, 0, 0) };
    go(); if (window.ResizeObserver) { let tm; const o = new ResizeObserver(() => { if (!host.isConnected) return o.disconnect(); clearTimeout(tm); tm = setTimeout(go, 120) }); o.observe(host) }
  }

  /* ---------- mesin latihan ---------- */
  function mesin(k, nyala) {
    const P = D.baru(74, 84), W = { kuis: ["#0d1f7c", "#1f45cf", "#4a7cf5", "#9fc2ff"], dnd: ["#074a4c", "#0f8a7e", "#2bb89a", "#93e8c0"], sim: ["#8f2c22", "#e0482a", "#ff7a4f", "#ffc09a"] }[k], K = "#1b1740";
    P.rect(5, 80, 64, 3, "#c9b27a"); for (let i = 0; i < 64; i++) if (i % 2) P.set(5 + i, 83, "#c9b27a");
    /* badan: samping kiri gelap, depan, tepi kanan terang */
    P.rect(7, 4, 60, 77, K); P.rect(8, 5, 7, 75, W[0]); P.rect(15, 5, 44, 75, W[1]); P.rect(59, 5, 7, 75, W[2]); P.rect(64, 5, 2, 75, W[3]);
    /* papan nama menyala */
    P.rect(11, 7, 52, 11, K); for (let y = 0; y < 9; y++) for (let x = 0; x < 50; x++) P.set(12 + x, 8 + y, y < 2 ? "#fff6c8" : (D.by(x, y) + .5) > y / 9 ? "#ffd23f" : "#ffb81f"); for (let i = 0; i < 9; i++) P.rect(14 + i * 5.4 | 0, 12, 3, 2, i % 2 ? "#0a1a6b" : "#ff5a3c");
    /* layar */
    P.rect(12, 21, 50, 34, K); P.rect(14, 23, 46, 30, "#070f45"); const s = (x, y, w, h, c) => P.rect(14 + x, 23 + y, w, h, c);
    if (k === "kuis") { s(0, 0, 46, 30, "#10258a"); s(6, 3, 34, 9, "#fff3d6"); s(9, 6, 22, 1, "#0a1a6b"); s(9, 8, 15, 1, "#0a1a6b"); [["#2b5cf0", 4, 15], ["#ff5a3c", 24, 15], ["#ffd23f", 4, 22], ["#1fb292", 24, 22]].forEach(([c, x, y]) => { s(x, y, 18, 6, c); s(x, y, 18, 1, "#ffffff"); s(x + 5, y + 3, 9, 1, c === "#ffd23f" ? "#0a1a6b" : "#fff3d6") }); P.spr(14 + 33, 23 + 22, [".....W", "....WW", "W..WW.", "WWWW..", ".WW..."], { W: "#ffffff" }) }
    if (k === "dnd") { s(0, 0, 46, 30, "#0b3a5c"); [[3, 18, "#1fb292"], [18, 18, "#ffd23f"], [33, 18, "#ff5a3c"]].forEach(([x, y, c]) => { s(x, y, 11, 9, c); s(x + 1, y + 2, 9, 7, "#070f45"); s(x + 1, y + 7, 9, 1, c) }); s(5, 20, 7, 4, "#fff3d6"); s(20, 4, 12, 8, "#ffffff"); s(22, 6, 8, 1, "#0a1a6b"); s(22, 8, 5, 1, "#0a1a6b"); [12, 14, 16].forEach(y => s(25, y, 1, 1, "#ffd23f")); P.spr(14 + 28, 23 + 9, ["KK....", "KWK...", "KWWK..", "KWWWK.", "KWWKK.", "KKWK..", "..KK.."], { K, W: "#ffffff" }) }
    if (k === "sim") { s(0, 0, 46, 30, "#8fc0ff"); s(0, 20, 46, 10, "#d9a964"); s(3, 3, 14, 10, "#fff3d6"); s(4, 4, 12, 8, "#4a86fa"); s(9, 4, 1, 8, "#fff3d6"); [[10, "#0b6e68", "#4a2b30"], [30, "#ff5a3c", "#1b1740"]].forEach(([x, c, h]) => { s(x, 18, 9, 8, c); s(x + 1, 10, 7, 7, "#f2b48a"); s(x, 8, 9, 4, h); s(x + 2, 13, 1, 1, K); s(x + 5, 13, 1, 1, K) }); s(16, 22, 15, 3, "#8a4f2c"); s(16, 22, 15, 1, "#e0a45e"); s(20, 3, 15, 6, "#ffffff"); s(22, 9, 2, 2, "#ffffff"); s(22, 5, 11, 1, "#0a1a6b"); s(22, 7, 7, 1, "#0a1a6b") }
    for (let y = 0; y < 30; y += 2) for (let x = 0; x < 46; x++) { const v = P.get(14 + x, 23 + y); P.set(14 + x, 23 + y, D.u32(D.mix([v & 255, v >> 8 & 255, v >> 16 & 255], [7, 15, 69], nyala ? .07 : .45).map(Math.round))) }
    if (!nyala) for (let y = 1; y < 30; y += 2) for (let x = 0; x < 46; x++) { const v = P.get(14 + x, 23 + y); P.set(14 + x, 23 + y, D.u32(D.mix([v & 255, v >> 8 & 255, v >> 16 & 255], [7, 15, 69], .4).map(Math.round))) }
    P.rect(16, 24, 9, 1, "#8fc0ff"); P.rect(16, 25, 1, 5, "#8fc0ff");
    /* panel tombol dan laci koin */
    P.rect(5, 57, 64, 10, K); P.rect(6, 58, 62, 6, W[2]); P.rect(6, 58, 62, 1, W[3]); P.rect(6, 64, 62, 2, W[0]); P.rect(16, 54, 2, 6, "#e6ebff"); P.rect(14, 51, 6, 5, K); P.rect(15, 52, 4, 3, "#ff5a3c"); P.rect(15, 52, 1, 1, "#ffffff"); [[32, "#ffd23f"], [41, "#ffffff"], [50, "#ff8ca5"]].forEach(([x, c]) => { P.rect(x, 59, 6, 4, K); P.rect(x + 1, 59, 4, 2, c); P.rect(x + 1, 61, 4, 1, W[0]) });
    P.rect(27, 70, 20, 9, K); P.rect(28, 71, 8, 7, W[0]); P.rect(38, 71, 8, 7, W[0]); P.glow(31, 73, "#ffd23f"); P.glow(31, 74, "#ffd23f"); P.glow(41, 73, "#ffd23f"); P.glow(41, 74, "#ffd23f");
    return cv(P, "ms");
  }

  /* ---------- halaman ---------- */
  const TEMA = { latihan: "all", progres: "all", tujuan: 0, peta: 2, course: "all", petunjuk: 0, glosarium: 1, referensi: 2, faq: 1, "e-learning": 0, tentang: 2, kontak: 1, pengaturan: 0 };
  function halaman(v, h) {
    const s = h.split("/")[0]; document.body.dataset.hal = v === "page" ? s : v;
    if (v === "course") { const h1 = $(".chead"); let k = $("#rb-kc"); if (!k) { k = document.createElement("section"); k.id = "rb-kc"; k.className = "rb-kep"; k.innerHTML = '<div class="wrap"></div>'; $('[data-v="course"]').prepend(k); $(".wrap", k).append(h1.children[0]); const d = lipat($("#cart").parentNode, "Tonton video perkenalan materi"); $("#chaps").after(d) } kepala(k, "all");
      $$("#chaps > .chap").forEach((c, i) => { const b = $(":scope > button, :scope > a", c); if (b && !$(".rb-ck", b) && i < 3) { const q = document.createElement("canvas"); q.className = "rb-ck"; q.dataset.pita = i; q.dataset.w = 64; q.dataset.h = 34; q.setAttribute("aria-hidden", "true"); b.prepend(q) } else if (b && !$(".rb-ck", b)) { const m = document.createElement("span"); m.className = "rb-ck rb-cm"; m.append(mesin("kuis", true), mesin("dnd", true), mesin("sim", true)); b.prepend(m) } }); pita($("#chaps")) }
    if (v !== "page") return;
    const pg = $("#pg"), ph = $(".phr", pg);
    if (ph) { ph.classList.add("rb-kep"); const kanan = $(".phg > div:nth-child(2)", ph), w = $$(".sc2 > .wrap", pg).filter(x => !x.closest("#nilai-sec")).pop();
      if (kanan && $("video,.frame", kanan) && w) { const d = lipat(kanan, "Tonton video tentang halaman ini"), n = $(":scope > .thn", w); n ? n.before(d) : w.append(d) }
      if (s === "progres" && kanan) koleksi(pg, kanan);
      kepala(ph, TEMA[s] ?? "all") }
    if (s === "latihan") $$(".lx-tabs2 [role=tab]", pg).forEach(b => { if ($(".ms", b)) return; const k = b.dataset.t, q = document.createElement("span"); q.className = "rb-ms"; q.append(mesin(k, true)); b.prepend(q) });
    pita(pg);
  }
  const lipat = (el, t) => { const d = document.createElement("details"); d.className = "rb-vid"; d.innerHTML = `<summary><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></span>${t}</summary>`; d.append(el); return d };
  /* Progres: benda yang dikumpulkan Labi dari tiap pelajaran */
  function koleksi(pg, ringkas) {
    const w = $(".sc2 > .wrap", pg); if (!w || $(".rb-kol", w)) return; let n = 0; const sec = document.createElement("section"); sec.className = "rb-kol"; sec.setAttribute("aria-labelledby", "rb-kolj");
    sec.innerHTML = `<div class="rb-kolh"><span class="labi happy" aria-hidden="true"></span><div><h2 id="rb-kolj">Koleksi Labi</h2><p>Setiap pelajaran yang selesai memberi satu benda. ${done.size ? `Kamu sudah punya ${done.size} dari ${total}.` : "Selesaikan pelajaran pertama untuk mulai mengumpulkan."}</p></div></div><div class="rb-rak">${C.chapters.map((c, i) => `<div><h3>${esc(c.t)}</h3><ul>${c.l.map((L, j) => { const d = done.has(i + "-" + j), k = n++, lk = locked(i, j); return `<li class="${d ? "ok" : ""}" data-b="${k}">${lk ? `<span class="kot"><b>${esc(L.t)}</b><small>Terkunci</small></span>` : `<a class="kot" href="#/lesson/${i}-${j}"><b>${esc(L.t)}</b><small>${d ? "Didapat" : "Buka pelajaran"}</small></a>`}</li>` }).join("")}</ul></div>`).join("")}</div>`;
    $$("[data-b]", sec).forEach(l => $(".kot", l).prepend(benda(+l.dataset.b, l.classList.contains("ok")))); w.prepend(sec, ringkas); w.prepend(ringkas); w.prepend(sec); const nx = $(".pg-n", w); if (nx) w.prepend(nx);   /* langkah berikutnya tetap paling atas: di sini alasan dan saran belajarnya dijelaskan */
  }
  function pelajaran(art) { const v = $('[data-v="lesson"]'), h = $(".rb-lh", art); if (!h) return; $$(":scope > .rb-lh", v).forEach(x => x.remove()); v.prepend(h); h.classList.add("rb-kep"); requestAnimationFrame(() => kepala(h, +h.dataset.bab)) }
  return { pita, kepala, mesin, benda, halaman, pelajaran };
})();
