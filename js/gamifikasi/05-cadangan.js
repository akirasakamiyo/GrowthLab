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
  /* sertifikat formal bergaya GrowthLab (revisi 2026-12-08): kertas terang, bingkai navy berlapis dengan garis kuning,
     susunan rata tengah, judul Anton, nama Bricolage Grotesque, label Space Mono, segel navy berlogo, dua tanda tangan.
     Font diambil dari vendor/fonts (dimuat dulu oleh G.certFile sebelum menggambar). */
  const CERT_IMG = { logo: "assets/ikon/ikon-512.png" };
  const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src });
  G.certificate = (name, img = {}) => {
    const W = 2400, H = 1697, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d"), I = G.info(), H2 = typeof GLX !== "undefined" ? GLX.hitung() : {};
    const DISP = "Anton,'Bricolage Grotesque',Impact,sans-serif", SANS = "'DM Sans',Inter,Arial,sans-serif", MONO = "'Space Mono',ui-monospace,monospace";
    const HEAD = "'Bricolage Grotesque','DM Sans',sans-serif", SIG = '"Snell Roundhand","Apple Chancery","Segoe Script","Brush Script MT",cursive';
    const NAVY = "#14185e", GOLD = "#d9a514", ORG = "#b23a12", INK = "#2a2f45", MUT = "#6b6f86", PAPER = "#fbf9f3";
    const font = (w, sz, f, st = "") => { x.font = `${st} ${w} ${sz}px ${f}`.trim() };
    const spaced = (t, cx, y, sp) => { const ws = [...t].map(c => x.measureText(c).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (t.length - 1); let px = cx - tw / 2; x.textAlign = "left"; [...t].forEach((c, k) => { x.fillText(c, px, y); px += ws[k] + sp }); x.textAlign = "center"; return tw };
    const fit = (t, max, w, sz, f) => { font(w, sz, f); while (x.measureText(t).width > max && sz > 30) { sz -= 4; font(w, sz, f) } return sz };
    const wrap = (t, cx, y, max, lh) => { const out = []; let ln = ""; t.split(" ").forEach(w => { const tst = ln ? ln + " " + w : w; if (x.measureText(tst).width > max && ln) { out.push(ln); ln = w } else ln = tst }); out.push(ln); out.forEach((l, k) => x.fillText(l, cx, y + k * lh)); return out.length };
    const hr = (x1, x2, y, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(x1, y); x.lineTo(x2, y); x.stroke() };
    const diamond = (cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r, cy); x.closePath(); x.fill() };

    /* kertas dan bingkai berlapis */
    x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
    const frame = (o, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.strokeRect(o, o, W - 2 * o, H - 2 * o) };
    x.fillStyle = NAVY; x.fillRect(0, 0, W, 40); x.fillRect(0, H - 40, W, 40); x.fillRect(0, 0, 40, H); x.fillRect(W - 40, 0, 40, H);
    frame(70, 4, NAVY); frame(86, 3, GOLD); frame(100, 1.5, NAVY);
    [[100, 100], [W - 100, 100], [100, H - 100], [W - 100, H - 100]].forEach(([a, b]) => diamond(a, b, 16, GOLD));

    /* kepala: logo dan merek */
    x.textAlign = "center";
    if (img.logo) { const s = 120, lx = W / 2 - s / 2, ly = 136; x.save(); x.beginPath(); x.roundRect ? x.roundRect(lx, ly, s, s, 28) : x.rect(lx, ly, s, s); x.clip(); x.drawImage(img.logo, lx, ly, s, s); x.restore() }
    x.fillStyle = NAVY; font(400, 46, DISP); spaced("GROWTHLAB", W / 2, 312, 10);
    x.fillStyle = MUT; font(700, 22, MONO); spaced("SELF DEVELOPMENT FOR JOB SEEKER", W / 2, 352, 6);

    /* judul */
    x.fillStyle = NAVY; font(400, 132, DISP); spaced("SERTIFIKAT", W / 2, 510, 18);
    x.fillStyle = ORG; font(700, 28, MONO); spaced("PENYELESAIAN PROGRAM", W / 2, 562, 12);
    x.fillStyle = MUT; font(500, 36, SANS, "italic"); x.fillText("Diberikan kepada", W / 2, 652);

    /* nama */
    const nm = name || "Peserta GrowthLab";
    x.fillStyle = NAVY; fit(nm, 1700, 800, 120, HEAD); x.fillText(nm, W / 2, 782);
    const nw = Math.max(520, x.measureText(nm).width / 2 + 40);
    hr(W / 2 - nw, W / 2 - 22, 828, 2, NAVY); hr(W / 2 + 22, W / 2 + nw, 828, 2, NAVY); diamond(W / 2, 828, 11, GOLD);

    /* isi */
    const nb = GLD.COURSE.chapters.length, nl = GLD.COURSE.chapters.reduce((n, c) => n + c.l.length, 0);
    const K = H2 && H2.ki != null ? GLD.KATEGORI[H2.ki][0] : null, ak = H2 && H2.akhir != null ? String(Math.round(H2.akhir * 10) / 10).replace(".", ",") : null;
    x.fillStyle = INK; font(500, 36, SANS);
    wrap(`atas keberhasilannya menyelesaikan program pembelajaran mandiri Self Development for Job Seeker yang terdiri dari ${nb} bab dan ${nl} pelajaran soft skill: ${GLD.COURSE.chapters.map(c => c.t).join(", ").replace(/, ([^,]*)$/, ", dan $1")}.`, W / 2, 902, 1560, 54);

    /* ringkasan capaian: kolom berlabel dipisah garis tipis */
    const cols = [ak && ["NILAI AKHIR", ak], K && ["PREDIKAT", K], ["PELAJARAN", `${nl} dari ${nl}`], ["LEVEL", `${I.level} · ${I.tier}`], ["PENGALAMAN", `${I.xp.toLocaleString("id-ID")} XP`], ["LENCANA", `${G.badgeList().filter(b => b.got).length} dari ${C.badges.length}`]].filter(Boolean).slice(0, 5);
    const sw = 1560, cw = sw / cols.length, sx = W / 2 - sw / 2, sy = 1052;
    hr(sx, sx + sw, sy, 1.5, "rgba(20,24,94,.25)"); hr(sx, sx + sw, sy + 132, 1.5, "rgba(20,24,94,.25)");
    cols.forEach(([k, v], i) => { const cx = sx + cw * i + cw / 2;
      if (i) { x.strokeStyle = "rgba(20,24,94,.25)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(sx + cw * i, sy + 24); x.lineTo(sx + cw * i, sy + 108); x.stroke() }
      x.fillStyle = ORG; font(700, 18, MONO); spaced(k, cx, sy + 50, 4);
      x.fillStyle = NAVY; fit(v, cw - 40, 700, 36, SANS); x.fillText(v, cx, sy + 100) });

    /* segel navy berlogo di tengah bawah */
    const scx = W / 2, scy = 1332;
    x.fillStyle = NAVY; x.beginPath(); x.arc(scx, scy, 118, 0, Math.PI * 2); x.fill();
    x.strokeStyle = GOLD; x.lineWidth = 4; x.beginPath(); x.arc(scx, scy, 104, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 1.5; x.beginPath(); x.arc(scx, scy, 70, 0, Math.PI * 2); x.stroke();
    x.fillStyle = "#ffffff"; font(700, 15, MONO);
    const ring = "GROWTHLAB  •  TEKNOLOGI PENDIDIKAN UNJ  •  " + new Date().getFullYear() + "  •  ", stp = Math.PI * 2 / ring.length;
    [...ring].forEach((c, k) => { x.save(); x.translate(scx, scy); x.rotate(-Math.PI / 2 + k * stp); x.translate(0, -82); x.fillText(c, 0, 0); x.restore() });
    if (img.logo) { x.save(); x.beginPath(); x.arc(scx, scy, 54, 0, Math.PI * 2); x.clip(); x.drawImage(img.logo, scx - 54, scy - 54, 108, 108); x.restore() }

    /* tanda tangan */
    const sig = (cx, n) => { x.fillStyle = NAVY; fit(n, 520, 400, 64, SIG); x.textAlign = "center"; x.fillText(n, cx, 1352);
      hr(cx - 280, cx + 280, 1378, 2, INK);
      x.fillStyle = INK; font(700, 28, SANS); x.fillText(n, cx, 1422); x.fillStyle = MUT; font(700, 18, MONO); spaced("PENGEMBANG GROWTHLAB", cx, 1456, 4) };
    sig(640, "Rifa Haqi Putra Wibowo"); sig(W - 640, "Thumpal Alvin");

    /* kaki: tanggal, nomor, lembaga */
    const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    let h = 0; for (const c of nm + tgl) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const no = `GL-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${(h % 65536).toString(16).toUpperCase().padStart(4, "0")}`;
    x.fillStyle = INK; font(700, 18, MONO); spaced(`DITERBITKAN ${tgl.toUpperCase()}   ·   NO. ${no}   ·   TEKNOLOGI PENDIDIKAN FIP UNIVERSITAS NEGERI JAKARTA`, W / 2, 1530, 3);
    x.fillStyle = MUT; font(500, 22, SANS, "italic"); x.fillText("Sertifikat ini adalah umpan balik belajar mandiri, bukan sertifikat resmi.", W / 2, 1568);
    return cv;
  };
  G.certFile = async name => {
    /* font situs dan logo dimuat dulu agar canvas tidak jatuh ke font cadangan */
    const fonts = document.fonts ? Promise.all(["400 100px Anton", "500 40px 'DM Sans'", "700 40px 'DM Sans'", "italic 500 22px 'DM Sans'", "700 24px 'Space Mono'", "800 38px 'Bricolage Grotesque'"].map(f => document.fonts.load(f).catch(() => null))) : Promise.resolve();
    const [, logo] = await Promise.all([fonts, loadImg(CERT_IMG.logo)]);
    const cv = G.certificate(name, { logo }), fn = `sertifikat-growthlab-${(name || "peserta").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.png`;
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
