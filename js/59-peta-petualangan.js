/* Peta petualangan di beranda: tiga pulau (tiga bab), 15 titik pelajaran di satu jalan, gedung kantor sebagai tujuan akhir.
   Gambar dari GLDUNIA (js/58-dunia-pixel.js); titiknya tautan dan tombol HTML asli supaya bisa dipakai lewat keyboard dan pembaca layar. */
window.GLPETA = (() => {
  const D = GLDUNIA, RM = () => matchMedia("(prefers-reduced-motion:reduce)").matches || document.documentElement.classList.contains("gl-reduce");
  const semua = () => done.size >= total, siap = () => FLAT.findIndex(k => !done.has(k));

  /* ---------- susunan laptop: 356 x 204, pulau naik dari kiri bawah ke kanan atas ---------- */
  const LAPTOP = {
    w: 356, h: 204, hz: 66,
    pulau: [[[60, 142, 55, 24], [30, 134, 27, 16], [92, 132, 25, 16]], [[180, 128, 48, 22], [152, 124, 24, 14], [208, 118, 24, 15]], [[298, 110, 50, 24], [268, 106, 25, 15], [328, 97, 27, 18]]],
    titik: [[17, 141], [38, 151], [60, 141], [83, 148], [102, 133], [142, 125], [162, 137], [184, 127], [205, 134], [220, 117], [262, 109], [281, 120], [301, 109], [321, 115], [338, 101]], tuju: [318, 88],
    papan: [[59, 179], [181, 164], [292, 148]], papanAkhir: [318, -2],
    benda: [["rumah", 39, 133, { w: 26 }], ["pohon", 14, 130, 7, "hijau"], ["pohon", 72, 130, 9, "tua"], ["pohon", 60, 126, 6, "hijau"], ["lampu", 53, 137], ["lampu", 92, 141], ["pagar", 21, 135, 2], ["kelapa", 98, 123, 21, 1], ["semak", 86, 128, 4], ["semak", 28, 157, 4], ["cemara", 6, 138, 15], ["semak", 72, 160, 4, "hijau"], ["batu", 48, 160, 3], ["peti", 82, 134], ["pohon", 107, 124, 5, "tua"],
      ["pendopo", 183, 116], ["pohon", 156, 116, 9, "jingga"], ["pohon", 145, 114, 6, "merah"], ["pohon", 205, 110, 8, "merah"], ["lampu", 170, 124], ["lampu", 212, 124], ["warung", 215, 108, "#14b8a6"], ["pohon", 172, 148, 5, "jingga"], ["semak", 190, 146, 4, "merah"], ["bangku", 194, 119], ["kelapa", 134, 122, 16, -1], ["papan", 151, 130], ["semak", 219, 128, 3, "jingga"],
      ["kantor", 318, 88], ["teropong", 278, 99], ["cemara", 258, 98, 18, "biru"], ["kincir", 344, 91], ["cemara", 296, 92, 19], ["cemara", 288, 90, 14, "biru"], ["lampu", 292, 105], ["lampu", 330, 107], ["pohon", 311, 128, 5, "kuning"], ["batu", 268, 121, 4], ["semak", 290, 129, 3, "hijau"], ["papan", 312, 103], ["batu", 335, 112, 3]],
    bunga: [[25, 142, 0], [49, 144, 0], [66, 152, 0], [74, 140, 0], [92, 150, 0], [30, 146, 0], [152, 131, 1], [173, 133, 1], [195, 138, 1], [178, 142, 1], [213, 129, 1], [270, 115, 2], [291, 116, 2], [308, 121, 2], [271, 104, 2], [327, 119, 2]],
    kolam: [[168, 126, 0]], perahu: [[118, 88, .5], [244, 170, 1], [-13, 178, 1]], mercu: [[122, 164, 7]],
    gunung: [[210, 30, 58], [120, 19, 42], [286, 17, 40]], awan: [[.5, .16, 2], [.68, .32, 0], [.4, .52, 3], [.9, .1, 1], [.27, .06, 3]], matahari: [276, 50, 15]
  };
  /* ---------- susunan HP: tegak, dibaca dari atas ke bawah ---------- */
  const HP = {
    w: 120, h: 480, hz: 0,
    pulau: [[[60, 52, 53, 33], [40, 60, 34, 27]], [[60, 166, 53, 33], [78, 174, 33, 27]], [[60, 282, 53, 34], [42, 290, 34, 27]], [[62, 416, 47, 21]]],
    titik: [[92, 38], [64, 45], [32, 54], [58, 68], [88, 62], [28, 152], [56, 160], [88, 168], [62, 182], [32, 174], [92, 266], [64, 274], [32, 284], [58, 300], [88, 292]], tuju: [62, 418],
    papan: [[38, 101], [82, 216], [38, 333]], papanAkhir: [60, 446],
    benda: [["rumah", 38, 40, { w: 26 }], ["pohon", 16, 48, 7, "hijau"], ["pohon", 62, 32, 8, "tua"], ["lampu", 78, 34], ["kelapa", 104, 46, 18, 1], ["lampu", 46, 62], ["semak", 74, 58, 4], ["semak", 32, 74, 4], ["pohon", 14, 68, 5, "tua"], ["papan", 20, 60], ["batu", 72, 80, 3],
      ["pendopo", 74, 150], ["pohon", 46, 144, 8, "jingga"], ["pohon", 100, 156, 7, "merah"], ["lampu", 42, 164], ["pohon", 14, 166, 5, "merah"], ["bangku", 76, 178], ["lampu", 104, 178], ["semak", 48, 190, 4, "jingga"], ["warung", 88, 192, "#14b8a6"], ["semak", 18, 180, 3, "merah"],
      ["teropong", 38, 268], ["cemara", 16, 278, 19, "biru"], ["kincir", 74, 260], ["cemara", 59, 256, 16], ["cemara", 104, 280, 19], ["lampu", 78, 284], ["lampu", 44, 294], ["pohon", 74, 310, 5, "kuning"], ["batu", 34, 306, 4], ["batu", 14, 294, 3], ["semak", 102, 298, 3],
      ["kantor", 62, 412], ["pohon", 24, 420, 7, "kuning"], ["cemara", 99, 418, 19], ["lampu", 44, 426], ["lampu", 80, 426]],
    bunga: [[48, 50, 0], [76, 46, 0], [44, 72, 0], [18, 60, 0], [70, 70, 0], [44, 156, 1], [70, 170, 1], [46, 178, 1], [76, 188, 1], [48, 280, 2], [78, 272, 2], [46, 302, 2], [72, 298, 2], [34, 424, 2], [90, 424, 2]],
    kolam: [], perahu: [[8, 112, 1], [92, 226, .5], [6, 352, 1]], mercu: [], gunung: [[84, 17, 40], [30, 12, 34]], awan: [[.55, .1, 3]], matahari: [100, -8, 10]
  };

  let el = null, S = null, raf = 0, t0 = 0, jalan = null, terlihat = true;
  const posLama = () => { try { return JSON.parse(sessionStorage.getItem("gl-peta-pos")) } catch (e) { return null } };

  function lukis(cfg, W, HH, hp, zona) {
    const ox = Math.floor((W - cfg.w) / 2), oy = HH - cfg.h, hz = hp ? oy + 2 : oy + cfg.hz, P = D.baru(W, HH), at = p => [p[0] + ox, p[1] + oy, ...p.slice(2)];
    const uf = hp ? x => .02 + x / W * .34 : x => (x - ox) / cfg.w * 1.02, uy = hp ? (y => D.cl((y - oy) / cfg.h * 1.1)) : null;
    const sun = [cfg.matahari[0] + ox, hz - 66 + cfg.matahari[1] + (hp ? 66 : 0), cfg.matahari[2]];
    const L0 = D.baru(W, HH), L1 = D.baru(W, HH); D.sky(L0, hz, uf, sun); D.mounts(L1, hz, uf, cfg.gunung.map(g => [g[0] + ox, g[1], g[2]]), hp ? 6 : 2);
    D.sea(P, hz, uf, hp ? null : sun);
    if (hp) { /* laut HP: makin ke bawah makin pagi */ const Q = D.baru(W, HH); D.sea(Q, 0, x => .9, null); for (let y = hz; y < HH; y++) for (let x = 0; x < W; x++) if (D.by(x, y) + .5 < uy(y) * .95) P.d[y * W + x] = Q.d[(12 + y % 137) * W + x] }
    const laut = P.d.slice();
    cfg.mercu.forEach(([x, y, r]) => { const [a, b] = at([x, y]); D.island(P, [[a, b, r + 5, r - 1]], D.LAND[0], 5, uf); D.O.mercu(P, a, b) });
    const M = cfg.pulau.map((e, i) => D.island(P, e.map(at), D.LAND[Math.min(2, i)], hp ? 11 : 13, uf)), darat = (x, y) => M.some(m => m(x, y));
    const jalur = D.curve([...cfg.titik, cfg.tuju].map(at)); D.road(P, jalur.filter(p => p[2] < 14 || darat(p[0] | 0, p[1] | 0)), darat);
    /* jembatan di antara pulau */
    [4, 9, ...(hp ? [14] : [])].forEach(n => { const s = jalur.filter(p => p[2] >= n && p[2] <= n + 1 && !darat(p[0] | 0, p[1] | 0)); if (s.length < 2) return; const a = s[0], b = s[s.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = 3 / l; D.bridge(P, [a[0] - (b[0] - a[0]) * k, a[1] - (b[1] - a[1]) * k], [b[0] + (b[0] - a[0]) * k, b[1] + (b[1] - a[1]) * k]) });
    cfg.bunga.forEach(([x, y, b], i) => { const [a, c] = at([x, y]); D.O.bunga(P, a, c, D.LAND[b].fl[i % 3]); if (i % 2) D.O.bunga(P, a + 3, c + 2, D.LAND[b].fl[(i + 1) % 3]) });
    D.taruh(P, cfg.benda.map(([n, x, y, ...r]) => [n, x + ox, y + oy, ...r]));
    const uW = hp ? null : x => uf(x) * 1.1 + .1;
    if (!hp) { D.malam(P, uW, .4); D.pendar(P, uf) } else { D.pendar(P, () => .3) }
    /* titik pelajaran (yang sekarang digambar bergerak di lapisan atas) */
    const now = siap(); cfg.titik.map(at).forEach(([x, y], i) => { if (i !== now) D.disc(P, x, y, done.has(FLAT[i]) ? "d" : BUKA_SEMUA ? "o" : "k") });
    /* kilau air: garis pendek yang hanya jatuh di laut terbuka */
    const kil = []; for (let i = 0; i < W * (HH - hz) / 210; i++) { const x = D.hs(i, 5) * W | 0, y = hz + 4 + (D.hs(i, 6) * (HH - hz - 6) | 0), n = 3 + (D.hs(i, 7) * 6 | 0); let ok = true; for (let k = -1; k <= n; k++) if (P.get(x + k, y) !== laut[y * W + Math.min(W - 1, Math.max(0, x + k))]) ok = false; if (ok) kil.push([x, y, n, D.hs(i, 8) * 6.28]) }
    const bin = []; for (let i = 0; i < W * hz / 300; i++) bin.push([D.hs(i, 11) * W | 0, D.hs(i, 12) * hz * .72 | 0, D.hs(i, 13) * 6.28, i % 5 === 0]);
    return { W, H: HH, ox, oy, hz, uf, hp, cfg, L0: L0.canvas(), L1: L1.canvas(), L2: P.canvas(), foam: P.foam, mill: P.mill, flag: P.flag, lamp: P.lamp, jalur, titik: cfg.titik.map(at), tuju: at(cfg.tuju), kil, bin: bin.filter(b => uf(b[0]) < .55 && !(b[0] > zona[0] && b[0] < zona[1] && b[1] > zona[2] && b[1] < zona[3])), perahu: cfg.perahu.map(at), now };
  }

  /* ---------- gambar per bingkai (sekitar 20 per detik, semuanya drawImage kecil) ---------- */
  function gambar(t) {
    const { cx: c, W, H } = S, B = S.B, q = Math.floor;
    c.drawImage(B.L0, 0, 0);
    B.bin.forEach(([x, y, f, big]) => { const s = Math.sin(t / 700 + f); if (s < -.55) return; c.fillStyle = s > .4 ? "#fff3d6" : "#8fa8ff"; c.fillRect(x, y, 1, 1); if (big && s > .1) { c.fillStyle = s > .6 ? "#ffd23f" : "#6d86e8"; c.fillRect(x - 1, y, 1, 1); c.fillRect(x + 1, y, 1, 1); c.fillRect(x, y - 1, 1, 1); c.fillRect(x, y + 1, 1, 1) } });
    const px = S.px, C = D.CL();
    B.cfg.awan.forEach(([u, v, k], i) => { const im = C[k], x = ((u * W + t / (900 - i * 60) + W * .2) % (W + im.width * 2)) - im.width; const g = D.cl(B.uf(x + im.width / 2)); c.globalAlpha = .13 + g * .8; c.drawImage(im, q(x - px * 3), q(v * B.hz)) }); c.globalAlpha = 1;
    /* burung */
    if (!S.diam) [0, 1, 2].forEach(i => { const x = W + 20 - ((t / 55 + i * 11) % (W + 260)), y = B.hz * (B.hp ? .75 : .5) + i % 2 * 6 + Math.sin(t / 600 + i) * 3; if (B.uf(x) < .3) return; const u = q(t / 160 + i) % 2; c.fillStyle = "#0a1a6b"; [[0, 0], [1, u ? -1 : 1], [2, u ? -1 : 1], [-1, u ? -1 : 1], [-2, u ? -1 : 1]].forEach(([a, b]) => c.fillRect(q(x) + a, q(y) + b, 1, 1)) });
    c.drawImage(B.L1, q(-px * 1.5), 0); c.drawImage(B.L2, 0, 0);
    B.kil.forEach(([x, y, n, f]) => { const s = Math.sin(t / 620 + f); if (s < .15) return; const m = s > .7 ? n : n - 2; c.fillStyle = B.uf(x) > .55 || B.hp ? "#a8e0fa" : "#3c80f0"; c.fillRect(x + ((n - m) >> 1), y, Math.max(1, m), 1) });
    const p = q(t / 420); c.fillStyle = "#e6f6ff"; B.foam.forEach(([x, y]) => { const k = (x + p) % 7; if (k < 5) c.fillRect(x, y + (k > 2 ? 1 : 0), 1, 1) }); c.fillStyle = "#6fbdf8"; B.foam.forEach(([x, y]) => { const k = (x - p + 700) % 11; if (k < 5) c.fillRect(x, y + 3 + (p + (x >> 4)) % 2, 1, 1) });
    /* kincir dan bendera */
    B.mill.forEach(([x, y]) => { for (let a = 0; a < 4; a++) { const r = t / 1400 + a * Math.PI / 2, dx = Math.cos(r), dy = Math.sin(r); for (let k = 1; k < 13; k++) { c.fillStyle = "#7a4030"; c.fillRect(Math.round(x + dx * k), Math.round(y + dy * k), 1, 1); if (k > 3) { c.fillStyle = k % 3 ? "#fffbe8" : "#d9c08c"; c.fillRect(Math.round(x + dx * k - dy * 1.4), Math.round(y + dy * k + dx * 1.4), 1, 1); c.fillRect(Math.round(x + dx * k - dy * 2.4), Math.round(y + dy * k + dx * 2.4), 1, 1) } } } c.fillStyle = "#ffd23f"; c.fillRect(x - 1, y - 1, 3, 3) });
    B.flag.forEach(([x, y]) => { for (let i = 0; i < 11; i++) { const o = Math.round(Math.sin(t / 220 - i * .7) * (i > 1 ? 1 : 0)); c.fillStyle = "#ff5a3c"; c.fillRect(x + i, y + o, 1, 3); c.fillStyle = "#fffef4"; c.fillRect(x + i, y + 3 + o, 1, 3) } });
    B.perahu.forEach(([x, y, k], i) => { const im = D.perahu(), s = k === 1 ? 26 : 13, dx = Math.sin(t / 5200 + i * 2) * 5, dy = Math.sin(t / 700 + i) > 0 ? 0 : 1; c.drawImage(im, q(x + dx), q(y + dy - s), s, s); c.fillStyle = "#d9f1ff"; c.fillRect(q(x + dx) + 2, q(y + dy) - (k === 1 ? 2 : 1), s - 5, 1) });
    /* titik sekarang + Labi */
    const n = B.now, T = B.titik[n]; let L = T || [B.tuju[0], B.tuju[1] + 6], fr = Math.sin(t / 300) > .2 ? 0 : 0, hop = 0;
    if (T) { const b = S.diam ? 0 : Math.round(Math.abs(Math.sin(t / 420)) * 2), r = (t / 1600) % 1; if (!S.diam) { c.fillStyle = "#fff3a8"; for (let a = 0; a < 26; a++) { if (a % 2 || r > .85) continue; const g = a / 26 * 6.283; c.fillRect(Math.round(T[0] + Math.cos(g) * (10 + r * 9)), Math.round(T[1] + Math.sin(g) * (7 + r * 7)), 1, 1) } } c.drawImage(S.dn, T[0] - 12, T[1] - 11 - b); hop = b }
    if (jalan) { const f = Math.min(1, (t - jalan.t) / jalan.d), e = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2, v = jalan.a + (jalan.b - jalan.a) * e, J = B.jalur, g = J.reduce((m, r) => Math.abs(r[2] - v) < Math.abs(m[2] - v) ? r : m, J[0]); L = g; fr = f < 1 ? 2 + q(t / 130) % 2 : 0; hop = f < 1 ? q(t / 130) % 2 : 0; if (f >= 1) { jalan = null; S.lap.classList.remove("jalan") } }
    else fr = S.diam ? 0 : q(t / 520) % 5 === 1 ? 1 : 0;
    c.drawImage(D.labi()[fr], q(L[0]) - 8, q(L[1]) - 23 - hop);
  }
  function putar(now) { raf = 0; if (!S || !el.isConnected || document.body.dataset.view !== "home" || document.hidden || !terlihat) return; if (now - t0 > 48) { t0 = now; S.px += (S.tx - S.px) * .14; gambar(now) } if (!S.diam) raf = requestAnimationFrame(putar) }
  const mulai = () => { if (!raf && S) { if (S.diam) gambar(0); else raf = requestAnimationFrame(putar) } };

  /* ---------- lapisan tombol ---------- */
  function tombol() {
    const { B, s } = S, X = v => (v * s).toFixed(1) + "px", now = B.now, nama = k => { const [i, j] = k.split("-").map(Number); return [i, j, C.chapters[i].l[j].t] }, buka = now < 0 ? "" : nama(FLAT[now])[2];
    const kiri = p => p[0] * s < 120 ? " ki" : p[0] * s > B.W * s - 120 ? " ka" : "";
    const N = B.titik.map((p, n) => { const k = FLAT[n], [i, , t] = nama(k), d = done.has(k), lk = locked(...k.split("-").map(Number)), skr = n === now, st = d ? "Selesai" : skr ? "Kamu di sini" : lk ? "Terkunci" : "Terbuka";
      const tip = `<span class="pt-tip${skr ? " tetap" : ""}${kiri(p)}" aria-hidden="true"><small>${st}</small>${esc(t)}</span>`, lab = `Pelajaran ${n + 1}, ${t}. ${skr ? "Berikutnya, kamu di sini" : st}`, gy = `style="left:${X(p[0])};top:${X(p[1])}"`;
      return `<li>${lk ? `<button type="button" class="pt kc" aria-disabled="true" data-n="${n}" aria-label="${esc(lab)}. Selesaikan ${esc(buka)} dulu" ${gy}>${tip}</button>` : `<a class="pt ${d ? "ok" : skr ? "skr" : ""}" data-n="${n}" href="#/lesson/${k}" aria-label="${esc(lab)}" ${gy}>${tip}</a>`}</li>` }).join("");
    const PP = C.chapters.map((c, i) => { const [x, y] = B.cfg.papan[i], n = chCount(i), Q = GLK.latLock("kuis", "b" + i).ok; return `<a class="papan" href="#/course/${i + 1}" style="left:${X(x + B.ox)};top:${X(y + B.oy)}"><b>${esc(c.t)}</b><span>${Q ? "Tuntas, kuis terbuka" : `${n} dari ${c.l.length} selesai`}</span></a>` }).join("");
    const [ax, ay] = B.cfg.papanAkhir;
    S.lap.innerHTML = `<ol class="pts" aria-label="15 pelajaran di peta">${N}</ol>${PP}<a class="papan akhir${B.hp ? "" : " atas"}" href="#/latihan" style="left:${X(ax + B.ox)};top:${X(ay + B.oy)}"><b>Nilai akhir dan sertifikat</b><span>${semua() ? "Selesaikan latihannya" : "Terbuka setelah semua latihan"}</span></a>`;
  }

  function ukur() {
    if (!el) return; const r = el.getBoundingClientRect(); if (!r.width) return; const hp = innerWidth < 700, dpr = Math.max(1, Math.round(devicePixelRatio || 1)), cfg = hp ? HP : LAPTOP;
    const s = Math.max(hp ? 3 : 2, Math.floor(r.width / cfg.w * dpr) / dpr), W = Math.ceil(r.width / s); let HH;
    if (hp) { const teks = el.querySelector(".rb-sapa"); HH = Math.ceil((teks.offsetTop + teks.offsetHeight + 34) / s) + cfg.h } else { const min = el.querySelector(".rb-sapa"); const atas = Math.ceil((min.offsetTop + min.offsetHeight) / s); HH = Math.max(Math.min(Math.ceil(innerHeight / s), atas + 210), cfg.h + 14, atas + 106) }
    const tanda = [W, HH, s, [...done].join()].join("|"); if (S && S.tanda === tanda && S.cv.isConnected) { mulai(); return }
    el.style.height = HH * s + "px"; const cv = el.querySelector("canvas"); cv.width = W; cv.height = HH; cv.style.width = W * s + "px"; cv.style.height = HH * s + "px";
    const cx = cv.getContext("2d"); cx.imageSmoothingEnabled = false; const dn = D.baru(24, 24); D.disc(dn, 12, 11, "n", true);
    const sp = el.querySelector(".rb-sapa"), zona = [sp.offsetLeft / s - 2, (sp.offsetLeft + sp.offsetWidth * (hp ? 1 : .8)) / s, sp.offsetTop / s - 3, (sp.offsetTop + sp.offsetHeight) / s], B = lukis(cfg, W, HH, hp, zona), lama = posLama(), n = B.now < 0 ? 15 : B.now;
    S = { tanda, cv, cx, W, H: HH, s, B, dn: dn.canvas(), lap: el.querySelector(".rb-lap"), px: 0, tx: 0, diam: RM() };
    tombol(); jalan = null;
    if (lama !== null && lama !== n && Math.abs(lama - n) < 4 && !S.diam) { jalan = { a: lama, b: n, t: performance.now() + 500, d: 1500 + Math.abs(lama - n) * 500 }; S.lap.classList.add("jalan") }
    try { sessionStorage.setItem("gl-peta-pos", n) } catch (e) {} gambar(jalan ? jalan.t : performance.now()); mulai();
  }
  let tm = 0;
  function pasang(host) {
    if (el !== host) { el = host; S = null;
      new IntersectionObserver(e => { terlihat = e[0].isIntersecting; mulai() }).observe(el);
      el.addEventListener("pointermove", e => { if (S && e.pointerType === "mouse") S.tx = (e.clientX / innerWidth - .5) * 2 });
      el.addEventListener("click", e => { const b = e.target.closest(".pt.kc"); if (!b) return; const [i, j] = nextUp(); toast(`Masih terkunci. Selesaikan dulu “${C.chapters[i].l[j].t}”.`) });
      el.addEventListener("keydown", e => { const b = e.target.closest(".pt"), g = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!b || !g) return; const t = el.querySelector(`.pt[data-n="${+b.dataset.n + g}"]`); if (t) { e.preventDefault(); t.focus() } });
      new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(ukur, 80) }).observe(el); document.addEventListener("visibilitychange", mulai);
    }
    ukur();
  }
  return { pasang, ukur, HP, LAPTOP };
})();
