/* ==================================================================
   PENCARIAN (2026-12-24): satu kotak untuk pelajaran, subbab, tujuan, istilah, latihan, dan bantuan.
   Isinya dibangun dari data yang ada (GLD, GLBANTU) saat pertama dibuka. Dibuka dari sidebar, tombol di bar atas HP, "/", atau Ctrl/Cmd+K.
   Soal kuis sengaja tidak diindeks supaya jawaban tidak bocor.
   ================================================================== */
(() => {
  const LUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2l5 5"/></svg>';
  const JENIS = [["", "Semua"], ["materi", "Pelajaran"], ["sub", "Subbab"], ["tujuan", "Tujuan"], ["istilah", "Istilah"], ["latihan", "Latihan"], ["bantuan", "Bantuan"]], NAMA = Object.fromEntries(JENIS);
  const polos = h => { const t = document.createElement("template"); t.innerHTML = String(h || "").replace(/<\/(li|p|h\d)>/g, " "); return t.content.textContent.replace(/\s+/g, " ").trim() };
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let IDX = null;
  function indeks() {
    const D = [], tambah = (j, t, isi, ket, ke, b = null, kw = "", les = null) => { t = polos(t); isi = polos(isi); D.push({ j, t, isi, ket, ke, b, les, nt: norm(t), nk: norm(kw), ni: norm(isi) }) };
    GLD.COURSE.chapters.forEach((c, i) => { tambah("materi", `Bab ${i + 1}: ${c.t}`, c.d, `${c.l.length} pelajaran`, ["#/course/" + (i + 1)], i);
      c.l.forEach((l, j) => { const h = `#/lesson/${i}-${j}`, k = `Bab ${i + 1}, ${polos(c.t)}`;
        tambah("materi", l.t, polos(l.judul) + ". " + l.intro, k, [h], i, l.kw.join(" "), [i, j]);
        l.bagian.forEach((g, n) => tambah("sub", g.h, g.isi, `Bab ${i + 1}, ${l.t}`, [h, "s-" + n], i, "", [i, j]));
        const g3 = window.GL3D_DATA && GL3D_DATA[i + "-" + j]; if (g3) tambah("sub", g3.h, g3.intro, `Kegiatan 3D di ${l.t}`, [h, "s-3d"], i, "3d interaktif " + Object.values(g3.titik).map(t => t.t).join(" "), [i, j]);
        tambah("tujuan", l.abcd.b.charAt(0).toUpperCase() + l.abcd.b.slice(1), "", `Tujuan pelajaran ${l.t}`, ["#/tujuan", null, i], i) }) });
    GLD.GLOS.forEach(g => tambah("istilah", g.t, g.a, `Istilah Bab ${g.b + 1}`, ["#/glosarium", null, null, g.t], g.b));
    [["all", "Kuis Gabungan", null], ...GLD.COURSE.chapters.map((c, i) => ["b" + i, `Kuis Bab ${i + 1}: ${c.t}`, i])].forEach(([m, t, b]) => tambah("latihan", t, "Pilihan ganda dengan pembahasan", "Kuis", ["#/latihan/kuis/" + m], b, "kuis soal pilihan ganda"));
    GLD.DND.forEach(d => tambah("latihan", d.t, d.p, "Drag & drop", ["#/latihan/dnd/" + d.id], d.les ? d.les[0] : null, "drag drop seret"));
    GLD.SIM.forEach(s => tambah("latihan", s.t, "Kasus kerja bercabang", "Simulasi", ["#/latihan/sim/" + s.id], s.les && s.les[0] ? s.les[0][0] : null, "simulasi kasus kerja"));
    GLBANTU.A.forEach(([id, k, t, isi]) => tambah("bantuan", t, isi, k, ["#/petunjuk/" + id]));
    FAQ.forEach(([q, a]) => tambah("bantuan", q, a, "FAQ", ["#/faq"]));
    return D;
  }
  function cari(q, j, b) {
    const T = norm(q).split(/\s+/).filter(Boolean); if (!T.length) return [];
    return (IDX = IDX || indeks()).filter(d => (!j || d.j === j) && (b === "" || d.b === +b)).map(d => {
      let s = 0; for (const t of T) { const x = d.nt.startsWith(t) ? 9 : new RegExp("(^|[^a-z0-9])" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(d.nt) ? 7 : d.nt.includes(t) ? 5 : d.nk.includes(t) ? 4 : d.ni.includes(t) ? 1 : 0; if (!x) return null; s += x }
      return { d, s: s / T.length + (d.j === "materi" ? .8 : d.j === "sub" || d.j === "istilah" ? .3 : 0) } }).filter(Boolean).sort((a, b) => b.s - a.s);
  }
  const tanda = (s, T) => { const n = norm(s); if (n.length !== s.length) return esc(s); const m = new Array(s.length); T.forEach(t => { for (let i = n.indexOf(t); i >= 0; i = n.indexOf(t, i + 1)) m.fill(1, i, i + t.length) }); let o = "", on = 0; for (let i = 0; i < s.length; i++) { if (!!m[i] !== !!on) { o += on ? "</mark>" : "<mark>"; on = !on } o += esc(s[i]) } return o + (on ? "</mark>" : "") };
  const cuplik = (d, T) => { let p = T.map(t => d.ni.indexOf(t)).filter(x => x >= 0).sort((a, b) => a - b)[0] || 0; p = Math.max(0, p - 40); if (p) p = d.isi.indexOf(" ", p) + 1; const x = d.isi.slice(p, p + 130); return (p ? "…" : "") + tanda(x, T) + (p + 130 < d.isi.length ? "…" : "") };

  /* membuka hasil: pindah halaman, lalu ke bagian yang tepat setelah halamannya tampil */
  function buka([h, id, tj, ist]) {
    let n = 0; const sama = location.hash === h, tuju = () => {
      if (GLTR.aktif() && ++n < 60) return setTimeout(tuju, 50);   /* halaman lama masih memudar */
      if (location.hash !== h) return;                              /* dialihkan, misalnya karena pelajarannya masih terkunci */
      const e = id ? document.getElementById(id) : tj != null ? document.querySelectorAll(".tjk>li")[tj] : document.getElementById("gq"); if (!e || !e.offsetParent) return;
      if (ist) { document.querySelector('#gch [data-b="-1"]').click(); e.value = ist; e.dispatchEvent(new Event("input", { bubbles: true })) } if (tj != null) e.querySelector("details").open = true;
      GLGERAK.gulir(e, { offset: innerWidth <= 760 ? -150 : -110 }); if (id) { e.tabIndex = -1; e.focus({ preventScroll: true }) } }, isi = id || tj != null || ist;
    if (sama) return isi ? tuju() : dispatchEvent(new HashChangeEvent("hashchange"));   /* alamat sama: jalankan ulang rutenya */
    if (isi) addEventListener("hashchange", tuju, { once: true });
    location.hash = h;
  }

  let D = null;
  function dialog(awal = "") {
    if (D || document.querySelector("dialog[open]") || GLGERAK.terkunci()) return;
    const asal = document.activeElement; let j = "", b = "";
    D = document.createElement("dialog"); D.className = "cr"; D.setAttribute("aria-label", "Cari di GrowthLab");
    D.innerHTML = `<div class="cr-k"><span class="cr-l">${LUP}</span><input type="search" id="cr-q" placeholder="Cari pelajaran, istilah, atau bantuan" aria-label="Kata yang dicari" autocomplete="off" spellcheck="false" enterkeyhint="search"><button type="button" class="cr-x">Tutup</button></div>
      <div class="cr-f"><div class="cr-j" role="group" aria-label="Jenis hasil">${JENIS.map(([k, t], i) => `<button type="button" data-j="${k}" aria-pressed="${!i}">${t}</button>`).join("")}</div>
        <select aria-label="Saring bab"><option value="">Semua bab</option>${GLD.COURSE.chapters.map((c, i) => `<option value="${i}">Bab ${i + 1}</option>`).join("")}</select></div>
      <p class="gl-siar" role="status" aria-live="polite"></p><div class="cr-h"></div>`;
    const inp = D.querySelector("input"), H = D.querySelector(".cr-h"), S = D.querySelector("[role=status]"), sel = D.querySelector("select"); let R = [], maks = 20;
    const baris = (d, i, T) => { const kunci = d.les && locked(d.les[0], d.les[1]); return `<li><a href="${d.ke[0]}" data-i="${i}"><small>${NAMA[d.j]}</small><b>${tanda(d.t, T)}</b><span>${esc(d.ket)}${kunci ? " · Masih terkunci" : ""}</span>${T.length && d.isi && d.j !== "latihan" ? `<p>${cuplik(d, T)}</p>` : ""}</a></li>` };
    const gambar = () => {
      const q = inp.value.trim(), T = norm(q).split(/\s+/).filter(Boolean);
      if (!T.length) { IDX = IDX || indeks(); const ak = GLCAP.load().akhir, cp = les => IDX.find(d => d.j === "materi" && d.les && d.les.join("-") === les), nx = nextUp(), nk = nx && nx.join("-"); R = [];
        const a = ak && cp(ak), c = nk && nk !== ak && !done.has(nk) && cp(nk); let o = ""; if (a) { R.push(a); o += `<h2>Terakhir dibaca</h2><ul>${baris(a, 0, [])}</ul>` } if (c) { R.push(c); o += `<h2>Pelajaran berikutnya</h2><ul>${baris(c, R.length - 1, [])}</ul>` }
        H.innerHTML = o + `<h2>Contoh pencarian</h2><p class="cr-c">${["burnout", "wawancara", "empati", "nilai akhir", "cadangan"].map(x => `<button type="button" data-q="${x}">${x}</button>`).join("")}</p>`; S.textContent = ""; return }
      const X = cari(q, j, b); R = X.map(x => x.d); S.textContent = X.length ? `${X.length} hasil` : "Tidak ada hasil";
      H.innerHTML = X.length ? `<h2>${X.length} hasil</h2><ul>${R.slice(0, maks).map((d, i) => baris(d, i, T)).join("")}</ul>${X.length > maks ? `<button type="button" class="btn cr-m">Tampilkan ${Math.min(20, X.length - maks)} lagi</button>` : ""}`
        : `<div class="cr-0"><span class="labi think" aria-hidden="true"></span><h2>Belum ketemu “${esc(q)}”</h2><p>${j || b !== "" ? "Coba lihat semua jenis dan semua bab, atau pakai kata lain." : "Coba kata yang lebih pendek atau istilah lain, atau tanya Labi."}</p>${j || b !== "" ? '<button type="button" class="btn p" data-semua>Cari di semua</button>' : '<button type="button" class="btn p" data-labi>Tanya Labi</button>'}</div>`;
    };
    const set = (k, v) => { j = k; b = v; sel.value = v; D.querySelectorAll("[data-j]").forEach(x => x.setAttribute("aria-pressed", x.dataset.j === j)); maks = 20; gambar() };
    inp.addEventListener("input", () => { maks = 20; H.scrollTop = 0; gambar() }); sel.onchange = () => set(j, sel.value);
    D.addEventListener("click", e => {
      if (e.target === D || e.target.closest(".cr-x")) return D.close(); const t = e.target.closest("button,a"); if (!t) return;
      if (t.dataset.j != null) set(t.dataset.j, b); else if (t.dataset.q) { inp.value = t.dataset.q; gambar(); inp.focus() } else if ("semua" in t.dataset) { set("", ""); inp.focus() }
      else if (t.matches(".cr-m")) { const n = maks; maks += 20; gambar(); H.querySelectorAll("li a")[n].focus() }
      else if ("labi" in t.dataset) { const q = inp.value; D.close(); document.getElementById("chat").classList.contains("open") || document.getElementById("chatfab").click(); setTimeout(() => { document.getElementById("cin").value = q }, 250) }
      else if (t.dataset.i && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); const d = R[t.dataset.i]; D.dataset.pindah = 1; D.close(); buka(d.ke) } });
    D.addEventListener("keydown", e => {
      const L = [...H.querySelectorAll("li a")], i = L.indexOf(document.activeElement);
      if (e.key === "Escape") { e.preventDefault(); D.close() }   /* kotak jenis "search" di Chrome hanya mengosongkan isinya pada Esc pertama */
      else if (e.key === "Enter" && e.target === inp) { e.preventDefault(); if (inp.value.trim() && L[0]) L[0].click() }
      else if (e.key === "ArrowDown" && L.length && (i >= 0 || e.target === inp)) { e.preventDefault(); L[Math.min(i + 1, L.length - 1)].focus() }
      else if (e.key === "ArrowUp" && i >= 0) { e.preventDefault(); (L[i - 1] || inp).focus() } });
    D.addEventListener("close", () => { const pindah = D.dataset.pindah; D.remove(); D = null; GLGERAK.kunci(false); if (!pindah && asal && asal.isConnected) asal.focus() });
    document.body.append(D); GLGERAK.kunci(true); D.showModal(); inp.value = awal; gambar(); inp.focus();
  }

  const st = document.querySelector(".sbn-top");
  if (st) { const t = document.createElement("button"); t.type = "button"; t.className = "sbn-cr"; t.dataset.cari = ""; t.dataset.tip = "Cari"; t.setAttribute("aria-label", "Cari di GrowthLab"); t.innerHTML = LUP + '<span>Cari</span><kbd aria-hidden="true">/</kbd>'; st.after(t) }
  document.addEventListener("click", e => { if (e.target.closest("[data-cari]")) { const b = document.querySelector(".sbn-dim"); if (document.body.classList.contains("sbn-open") && b) b.click(); dialog() } });
  addEventListener("keydown", e => { const K = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k", G = e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !e.target.isContentEditable;
    if (!K && !G || window.GLTUR && GLTUR.fase !== "mati") return; if (GLGERAK.terkunci() && !D) return; e.preventDefault(); D ? K && D.close() : dialog() });
  addEventListener("hashchange", () => D && D.close());
  window.GLCARI = { cari, dialog, indeks: () => (IDX = IDX || indeks()) };
})();
