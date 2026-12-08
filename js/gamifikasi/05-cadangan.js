/* ==================================================================
   GAMIFIKASI · Fase 4: cadangan progres (ekspor/impor JSON) & sertifikat
   - Bagian ini SELALU tampil di panel (juga saat mode gamifikasi nonaktif),
     karena cadangan progres berguna untuk semua pengguna.
   - Semua lewat GLG.storage, jadi tetap jalan bila penyimpanan diganti ke backend.
   ================================================================== */
(() => {
  const G = window.GLG, C = G.CFG;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  /* semua key progres GrowthLab yang ikut dicadangkan */
  const KEYS = ["mer-done", "gl-latihan", "gl-ui", "gl-badge", "gl-ord", "gl-gami", "gl-log"];
  const FORMAT = "growthlab-progres";

  /* ---------- unduh file tanpa server (Blob + <a download>) ---------- */
  function download(name, blob) {
    const a = document.createElement("a"), u = URL.createObjectURL(blob);
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
  const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` };

  /* ---------- ekspor / impor ---------- */
  G.exportData = () => {
    const data = {};
    KEYS.forEach(k => { const v = G.storage.get(k); if (v != null) data[k] = v });
    return { format: FORMAT, version: 1, exported: new Date().toISOString(), schemaVersion: C.schemaVersion, data };
  };
  G.exportFile = () => download(`growthlab-progres-${stamp()}.json`, new Blob([JSON.stringify(G.exportData(), null, 2)], { type: "application/json" }));
  /* validasi ketat: hanya key yang dikenal, tipe yang wajar; data gl-gami dimigrasikan saat dimuat ulang */
  G.parseImport = txt => {
    let o; try { o = JSON.parse(txt) } catch (e) { throw new Error("File bukan JSON yang valid.") }
    if (!o || o.format !== FORMAT || typeof o.data !== "object") throw new Error("File ini bukan cadangan progres GrowthLab.");
    const d = {};
    for (const k of KEYS) if (k in o.data) d[k] = o.data[k];
    if (d["mer-done"] && !Array.isArray(d["mer-done"])) throw new Error("Data pelajaran rusak.");
    if (d["gl-gami"] && !Array.isArray(d["gl-gami"].ledger)) throw new Error("Data gamifikasi rusak.");
    if (d["gl-latihan"] && typeof d["gl-latihan"] !== "object") throw new Error("Data latihan rusak.");
    if (!Object.keys(d).length) throw new Error("File cadangan kosong.");
    return d;
  };
  G.importData = d => { KEYS.forEach(k => { if (k in d) G.storage.set(k, d[k]) }); };

  /* ---------- sertifikat (PNG dari canvas, tanpa pustaka) ---------- */
  const allDone = () => { const s = new Set(G.storage.get("mer-done") || []); return GLD.COURSE.chapters.every((ch, i) => ch.l.every((_, j) => s.has(i + "-" + j))) };
  const nameOf = () => { const u = G.storage.get("gl-ui") || {}; return (u.nama || "").trim() };
  /* sertifikat bergaya GrowthLab (revisi 2026-12-08): latar navy berbintang piksel, judul Anton kapital,
     nama dengan coretan stabilo kuning, label Space Mono oranye, kartu berbingkai tebal dengan bayangan tegas,
     logo dan maskot Labi. Font diambil dari vendor/fonts (dimuat dulu oleh G.certFile sebelum menggambar). */
  const CERT_IMG = { logo: "assets/ikon/ikon-512.png", labi: "assets/maskot/labi.png" };
  const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src });
  G.certificate = (name, img = {}) => {
    const W = 2400, H = 1697, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d"), I = G.info(), H2 = typeof GLX !== "undefined" ? GLX.hitung() : {};
    const DISP = "Anton,'Bricolage Grotesque',Impact,sans-serif", SANS = "'DM Sans',Inter,Arial,sans-serif", MONO = "'Space Mono',ui-monospace,monospace";
    const SIG = '"Snell Roundhand","Apple Chancery","Segoe Script","Brush Script MT",cursive';
    const NAVY = "#14185e", NAVY2 = "#0b0e3a", CARD = "#1a1f47", SUN = "#ffd23f", ORG = "#ff8a5b", TEAL = "#5eead4", TXT = "#eef0ff", MUT = "#b9bee8", LINE = "rgba(233,235,255,.6)";
    const font = (w, sz, f, st = "") => { x.font = `${st} ${w} ${sz}px ${f}`.trim() };
    const spaced = (t, px, y, sp, align = "left") => { const ws = [...t].map(c => x.measureText(c).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (t.length - 1); let cx = align === "center" ? px - tw / 2 : align === "right" ? px - tw : px; x.textAlign = "left"; [...t].forEach((c, k) => { x.fillText(c, cx, y); cx += ws[k] + sp }); return tw };
    const fit = (t, max, w, sz, f) => { font(w, sz, f); while (x.measureText(t).width > max && sz > 30) { sz -= 4; font(w, sz, f) } return sz };
    const wrap = (t, px, y, max, lh) => { const out = []; let ln = ""; t.split(" ").forEach(w => { const tst = ln ? ln + " " + w : w; if (x.measureText(tst).width > max && ln) { out.push(ln); ln = w } else ln = tst }); out.push(ln); out.forEach((l, k) => x.fillText(l, px, y + k * lh)); return out.length };
    const rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h) };
    /* kartu bergaya situs: bingkai tebal + bayangan tegas ke kanan bawah */
    const card = (a, b, w, h, r, fill, stroke, sh) => { x.fillStyle = sh; rr(a + 14, b + 14, w, h, r); x.fill(); x.fillStyle = fill; rr(a, b, w, h, r); x.fill(); x.lineWidth = 4; x.strokeStyle = stroke; rr(a, b, w, h, r); x.stroke() };
    /* bintang piksel bentuk plus seperti latar Beranda */
    const star = (cx, cy, s, c) => { x.fillStyle = c; x.fillRect(cx - s / 2, cy - s * 1.5, s, s * 3); x.fillRect(cx - s * 1.5, cy - s / 2, s * 3, s) };
    /* coretan stabilo kuning seperti di judul situs */
    const swoosh = (a, y, w) => { x.save(); x.strokeStyle = SUN; x.lineCap = "round"; x.lineWidth = 30; x.globalAlpha = .95; x.beginPath(); x.moveTo(a, y + 6); x.bezierCurveTo(a + w * .2, y - 8, a + w * .4, y + 14, a + w * .6, y + 2); x.bezierCurveTo(a + w * .8, y - 8, a + w * .92, y + 4, a + w, y); x.stroke(); x.restore() };

    /* latar navy dengan cahaya lembut */
    const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#2a2fa0"); bg.addColorStop(.55, NAVY); bg.addColorStop(1, NAVY2);
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    const glow = x.createRadialGradient(W * .82, H * .9, 20, W * .82, H * .9, 900); glow.addColorStop(0, "rgba(255,138,91,.35)"); glow.addColorStop(1, "rgba(255,138,91,0)");
    x.fillStyle = glow; x.fillRect(0, 0, W, H);
    [[140, 120, 10, SUN], [620, 70, 8, TEAL], [1180, 120, 8, "#a5b4fc"], [1760, 64, 10, SUN], [2280, 150, 8, TEAL], [60, 820, 8, "#a5b4fc"], [2340, 760, 10, SUN], [300, 1640, 8, TEAL], [1300, 1650, 10, SUN], [2100, 1630, 8, "#a5b4fc"]].forEach(s => star(...s));

    /* kartu utama */
    const M = 96, CW = W - 2 * M - 14, CH = H - 2 * M - 14;
    card(M, M, CW, CH, 44, CARD, LINE, "rgba(5,7,30,.75)");
    const L = M + 110, R = M + CW - 110;

    /* kepala: logo + merek, pil kuning di kanan */
    if (img.logo) { x.save(); rr(L, M + 84, 112, 112, 26); x.clip(); x.drawImage(img.logo, L, M + 84, 112, 112); x.restore(); x.lineWidth = 4; x.strokeStyle = LINE; rr(L, M + 84, 112, 112, 26); x.stroke() }
    x.fillStyle = TXT; font(400, 76, DISP); x.textAlign = "left"; spaced("GROWTHLAB", L + 140, M + 168, 3);
    x.fillStyle = MUT; font(700, 22, MONO); spaced("SELF DEVELOPMENT FOR JOB SEEKER", L + 142, M + 196, 4);
    x.save(); x.translate(R - 290, M + 140); x.rotate(-.025); card(-14, -46, 310, 92, 14, SUN, NAVY2, "rgba(5,7,30,.6)");
    x.fillStyle = NAVY; font(700, 26, MONO); spaced("SERTIFIKAT", 141, -8, 6, "center"); font(700, 20, MONO); spaced("PENYELESAIAN", 141, 26, 6, "center"); x.restore();

    /* judul dan nama */
    const top = M + 360;
    x.fillStyle = ORG; font(700, 28, MONO); spaced("DENGAN BANGGA DIBERIKAN KEPADA", L, top, 8);
    const nm = (name || "Peserta GrowthLab").toUpperCase(), colW = 1240;
    const nsz = fit(nm, colW, 400, 200, DISP); const nw = x.measureText(nm).width;
    swoosh(L - 6, top + 40 + nsz * .9, Math.min(colW, nw + 20));
    x.fillStyle = "#ffffff"; font(400, nsz, DISP); x.textAlign = "left"; x.fillText(nm, L, top + 30 + nsz * .86);

    /* isi */
    const nb = GLD.COURSE.chapters.length, nl = GLD.COURSE.chapters.reduce((n, c) => n + c.l.length, 0);
    x.fillStyle = TXT; font(500, 40, SANS);
    const by = top + 120 + nsz;
    wrap(`Telah menyelesaikan program belajar mandiri Self Development for Job Seeker: ${nb} bab, ${nl} pelajaran soft skill, latihan soal, dan simulasi kasus kerja.`, L, by, colW, 62);
    /* tiga kartu bab seperti kartu materi di situs */
    const gap = 32, bw = (colW - gap * (nb - 1)) / nb, bt = by + 170;
    GLD.COURSE.chapters.forEach((c, i) => { const bx = L + i * (bw + gap);
      card(bx, bt, bw, 200, 24, "#232a6b", LINE, "rgba(5,7,30,.7)");
      x.fillStyle = ORG; font(700, 20, MONO); spaced("BAB " + String(i + 1).padStart(2, "0"), bx + 34, bt + 52, 4);
      x.fillStyle = "#ffffff"; fit(c.t, bw - 68, 800, 36, "'Bricolage Grotesque'," + SANS); x.textAlign = "left"; x.fillText(c.t, bx + 34, bt + 112);
      x.fillStyle = TEAL; font(700, 20, MONO); spaced(`✓ ${c.l.length} PELAJARAN`, bx + 34, bt + 172, 3) });

    /* panel profil kesiapan kerja di kanan */
    const PX = R - 600, PY = M + 300, PW = 600, PH = 760;
    card(PX, PY, PW, PH, 32, "#232a6b", LINE, "rgba(5,7,30,.7)");
    x.fillStyle = ORG; font(700, 24, MONO); spaced("PROFIL KESIAPAN KERJA", PX + 52, PY + 76, 5);
    const ak = H2 && H2.akhir != null ? Math.round(H2.akhir) : null, K = H2 && H2.ki != null ? GLD.KATEGORI[H2.ki][0] : null;
    /* cincin nilai seperti cincin progres di Ringkasan kursus */
    const rcx = PX + 170, rcy = PY + 250, rad = 104;
    x.lineWidth = 22; x.strokeStyle = "rgba(233,235,255,.16)"; x.beginPath(); x.arc(rcx, rcy, rad, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = SUN; x.lineCap = "round"; x.beginPath(); x.arc(rcx, rcy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ((ak != null ? ak : 100) / 100)); x.stroke(); x.lineCap = "butt";
    x.fillStyle = "#ffffff"; x.textAlign = "center"; font(400, ak != null ? 92 : 64, DISP); x.fillText(ak != null ? String(ak) : "100%", rcx, rcy + (ak != null ? 32 : 22));
    x.textAlign = "left"; x.fillStyle = MUT; font(700, 20, MONO); spaced(ak != null ? "NILAI AKHIR" : "PELAJARAN", PX + 318, PY + 222, 3);
    x.fillStyle = TXT; font(800, 38, "'Bricolage Grotesque'," + SANS); wrap(K || "Semua selesai", PX + 318, PY + 270, 240, 44);
    const rows = [["LEVEL", `${I.level} · ${I.tier}`], ["PENGALAMAN", `${I.xp.toLocaleString("id-ID")} XP`], ["LENCANA", `${G.badgeList().filter(b => b.got).length} dari ${C.badges.length}`]];
    rows.forEach(([k, v], i) => { const yy = PY + 450 + i * 110; x.strokeStyle = "rgba(233,235,255,.22)"; x.lineWidth = 2; x.setLineDash([8, 8]); x.beginPath(); x.moveTo(PX + 52, yy - 50); x.lineTo(PX + PW - 52, yy - 50); x.stroke(); x.setLineDash([]);
      x.fillStyle = ORG; font(700, 20, MONO); spaced(k, PX + 52, yy, 4); x.fillStyle = "#ffffff"; font(700, 34, SANS); x.textAlign = "right"; x.fillText(v, PX + PW - 52, yy + 6); x.textAlign = "left" });
    /* maskot Labi (piksel, frame pertama) menyembul di sudut panel */
    if (img.labi) { x.imageSmoothingEnabled = false; x.drawImage(img.labi, 0, 0, 48, 48, PX + 24, PY - 168, 192, 192); x.imageSmoothingEnabled = true }

    /* tanda tangan */
    const sy = M + CH - 250;
    [["Rifa Haqi Putra Wibowo", L], ["Thumpal Alvin", L + 640]].forEach(([n, px]) => {
      x.fillStyle = "#ffffff"; fit(n, 540, 400, 66, SIG); x.textAlign = "left"; x.fillText(n, px, sy);
      x.strokeStyle = LINE; x.lineWidth = 3; x.beginPath(); x.moveTo(px, sy + 26); x.lineTo(px + 540, sy + 26); x.stroke();
      x.fillStyle = TXT; font(700, 26, SANS); x.fillText(n, px, sy + 70); x.fillStyle = ORG; font(700, 18, MONO); spaced("PENGEMBANG GROWTHLAB", px, sy + 104, 4) });

    /* nomor dan tanggal */
    const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    let h = 0; for (const c of (name || "") + tgl) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const no = `GL-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${(h % 65536).toString(16).toUpperCase().padStart(4, "0")}`;
    x.fillStyle = MUT; font(700, 20, MONO); spaced("DITERBITKAN", R, sy - 20, 4, "right"); spaced("NOMOR", R, sy + 64, 4, "right");
    x.fillStyle = "#ffffff"; font(700, 34, SANS); x.textAlign = "right"; x.fillText(tgl, R, sy + 22); x.fillText(no, R, sy + 106); x.textAlign = "left";
    /* kaki */
    x.fillStyle = MUT; font(500, 22, SANS, "italic"); x.textAlign = "center";
    x.fillText("Teknologi Pendidikan FIP Universitas Negeri Jakarta  ·  Sertifikat ini adalah umpan balik belajar mandiri, bukan sertifikat resmi.", M + CW / 2, M + CH - 60);
    return cv;
  };
  G.certFile = async name => {
    /* font situs dan gambar dimuat dulu agar canvas tidak jatuh ke font cadangan */
    const fonts = document.fonts ? Promise.all(["400 100px Anton", "500 40px 'DM Sans'", "700 40px 'DM Sans'", "italic 500 22px 'DM Sans'", "700 24px 'Space Mono'", "800 38px 'Bricolage Grotesque'"].map(f => document.fonts.load(f).catch(() => null))) : Promise.resolve();
    const [, logo, labi] = await Promise.all([fonts, loadImg(CERT_IMG.logo), loadImg(CERT_IMG.labi)]);
    const cv = G.certificate(name, { logo, labi }), fn = `sertifikat-growthlab-${(name || "peserta").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.png`;
    if (cv.toBlob) cv.toBlob(b => download(fn, b), "image/png");
    else download(fn, new Blob([Uint8Array.from(atob(cv.toDataURL("image/png").split(",")[1]), c => c.charCodeAt(0))], { type: "image/png" }));
  };

  /* ---------- bagian panel ---------- */
  G.panelExtra = G.panelExtra || [];
  G.panelExtra.push(() => {
    const ok = allDone();
    return `<section class="gx-sec gx-keep" aria-labelledby="gx-ct"><span class="mono" id="gx-ct">Sertifikat penyelesaian</span>
      ${ok ? `<p>Semua bab selesai. Tulis namamu lalu unduh sertifikat (gambar PNG) berisi profil kesiapan kerjamu.</p>
        <label class="gx-lbl">Nama di sertifikat<input id="gx-nm" maxlength="60" autocomplete="name" value="${esc(nameOf())}" placeholder="Nama lengkap"></label>
        <div class="gx-row"><button type="button" class="btn p" data-gxb="cert">Unduh sertifikat</button></div>`
      : `<p>Sertifikat terbuka setelah semua ${GLD.COURSE.chapters.reduce((n, c) => n + c.l.length, 0)} pelajaran di ${GLD.COURSE.chapters.length} bab selesai.</p>`}
    </section>
    <section class="gx-sec gx-keep" aria-labelledby="gx-bk"><span class="mono" id="gx-bk">Cadangan progres</span>
      <p>Progres tersimpan di browser ini saja. Unduh cadangan sebelum ganti perangkat atau menghapus data browser, lalu pulihkan di perangkat baru.</p>
      <div class="gx-row"><button type="button" class="btn" data-gxb="export">Unduh cadangan (.json)</button>
        <label class="btn gx-file">Pulihkan dari file<input type="file" accept="application/json,.json" data-gxb="import"></label></div>
      <p class="gx-msg" role="status" aria-live="polite"></p></section>`;
  });

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-gxb]"); if (!b || b.tagName === "INPUT") return;
    if (b.dataset.gxb === "export") { if (G.log) G.log("export", {}); G.exportFile(); msg(b, "Cadangan diunduh.") }
    if (b.dataset.gxb === "cert") {
      const nm = (document.querySelector("#gx-nm") || {}).value || "";
      try { const u = G.storage.get("gl-ui") || {}; u.nama = nm.trim(); G.storage.set("gl-ui", u) } catch (_) {}
      if (G.log) G.log("sertifikat", {});
      G.certFile(nm.trim()); msg(b, "Sertifikat diunduh.");
    }
  });
  document.addEventListener("change", e => {
    const inp = e.target.closest('input[data-gxb="import"]'); if (!inp || !inp.files[0]) return;
    const f = inp.files[0]; inp.value = "";
    if (f.size > 5e6) return msg(inp, "File terlalu besar.");
    f.text().then(t => {
      let d; try { d = G.parseImport(t) } catch (err) { return msg(inp, err.message) }
      if (!confirm("Progres di browser ini akan diganti dengan isi file cadangan. Lanjutkan?")) return;
      G.importData(d); msg(inp, "Progres dipulihkan. Memuat ulang…"); setTimeout(() => location.reload(), 600);
    });
  });
  function msg(el, t) { const m = el.closest(".gx-sec").querySelector(".gx-msg"); if (m) m.textContent = t }
})();
