/* ==================================================================
   MATERI 3D (2026-12-24): ruang 3D interaktif di tiga pelajaran, dengan peta 2D yang selalu tersedia.
   Isi (teks, titik, tahap)   : js/56-tiga-data.js, dimuat bersama halaman supaya penjelasannya terbaca tanpa 3D dan tanpa internet.
   Mesin dan model            : vendor/three-gl.min.js dan js/3d/*.js, baru diunduh saat bagian 3D hampir terlihat (sekitar 600 KB, 165 KB terkompresi).
   Alur: js/09-app.js memanggil GL3D.html(key, k) saat merangkai pelajaran, lalu GL3D.pasang(art, key).
   Satu "keadaan" {sorot, garis, data, status, fokus} dipakai bersama oleh ruang 3D dan peta 2D, jadi keduanya selalu sama.
   Memori GPU dilepas saat pelajar pindah halaman; kegagalan 3D hanya memindahkan tampilan ke peta 2D, materi tidak pernah terkunci.
   Percakapan bercabang memakai mesin simulasi yang sudah ada (GLS.eng), tidak ada mesin kedua. Kegiatan di sini tidak dinilai.
   ================================================================== */
window.GL3D = (() => {
  const v = (document.currentScript.src.match(/\?.*$/) || [""])[0], BERKAS = ["vendor/three-gl.min.js", "js/3d/kit.js", "js/3d/mesin.js", "js/3d/adegan.js"];
  const q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)];
  const I = { kiri: "M9 7 4 12l5 5M4 12h9a6 6 0 0 1 6 6", kanan: "m15 7 5 5-5 5M20 12h-9a6 6 0 0 0-6 6", dekat: "M11 5v12M5 11h12", jauh: "M5 11h12", awal: "M4 5v5h5M4.6 10A8 8 0 1 1 4 14", sorot: "M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8" };
  const ik = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;

  /* unduh berurutan, sekali saja; yang gagal bisa dicoba lagi */
  const sudah = new Set(); let jalan = null; const dengar = new Set();
  const berkas = src => sudah.has(src) ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = src + v; s.dataset.susul = "1"; s.onload = () => { sudah.add(src); ok() }; s.onerror = () => { s.remove(); no(new Error("Gagal mengunduh " + src)) }; document.head.append(s) });
  const unduh = kabar => { dengar.add(kabar); return jalan = jalan || (async () => { try { for (let i = 0; i < BERKAS.length; i++) { dengar.forEach(f => f(i, BERKAS.length)); await berkas(BERKAS[i]) } } finally { jalan = null; dengar.clear() } })() };

  /* ---------- kerangka ---------- */
  const html = (key, k) => { const D = GL3D_DATA[key]; if (!D || D.sesudah !== k) return "";
    return `<section class="t3" aria-labelledby="s-3d"><h2 id="s-3d">${D.h}</h2><p class="t3-i">${D.intro}</p>
    <div class="t3-b" data-k="${key}">
      <div class="t3-a">${D.tab.length < 2 ? `<p class="t3-ju">${D.tab[0].t}</p>` : `<div class="t3-tab" role="group" aria-label="Kegiatan">${D.tab.map((t, i) => `<button type="button" data-tab="${i}" aria-pressed="${!i}">${t.t}</button>`).join("")}</div>`}
        <div class="t3-md" role="group" aria-label="Cara melihat"><button type="button" data-md="3" aria-pressed="true">${D.ruang}</button><button type="button" data-md="2" aria-pressed="false">${D.peta}</button></div></div>
      <div class="t3-l"><div class="t3-v"><div class="t3-r" role="group" tabindex="0" aria-label="${D.ruang}. Tombol panah untuk memutar, tambah dan kurang untuk memperbesar atau memperkecil, 0 untuk kembali ke tampilan awal."><div class="t3-h"></div></div><div class="t3-p" hidden></div><div class="t3-m" role="status"></div></div>
        <div class="t3-c" role="group" aria-label="Kontrol ruang 3D">${[["kiri", "Putar ke kiri"], ["kanan", "Putar ke kanan"], ["dekat", "Perbesar"], ["jauh", "Perkecil"], ["awal", "Kembali ke tampilan awal"]].map(([a, t]) => `<button type="button" data-km="${a}" aria-label="${t}" title="${t}">${ik(a)}</button>`).join("")}<button type="button" class="t3-s" data-km="sorot" aria-label="Sorotan" aria-pressed="true">${ik("sorot")}<span>Sorotan</span></button></div></div>
      <div class="t3-n"></div><p class="gl-siar t3-siar" role="status"></p>
    </div></section>` };

  function pasang(art, key) {
    const B = q(".t3-b", art); if (!B) return;
    const D = GL3D_DATA[key], N = D.langkah || D.titik, E = GLS.eng, C = D.kasus;
    const r3 = q(".t3-r", B), h3 = q(".t3-h", B), p2 = q(".t3-p", B), pesan = q(".t3-m", B), kontrol = q(".t3-c", B), panel = q(".t3-n", B), siar = q(".t3-siar", B);
    const s = { tab: 0, md: 3, sorot: true, pilih: Object.keys(D.titik)[0], tahap: 0, cabang: null, lapis: 0, soal: 0, jawab: null, urut: null, benar: 0, st: null, hasil: null };
    let mesin = null, gagal = false, setuju = false, memuat = false, kini = {};
    if (C) Object.values(C.nodes).forEach(n => n.c.forEach((c, i) => c.id = "abc"[i]));
    const T = () => D.tab[s.tab], acak = a => GLX.ui.mix(a.map((_, i) => i));

    /* ---------- panel penjelasan ---------- */
    const kepala = (n, t, x) => `<span class="mono">${n}</span><h3 tabindex="-1">${t}</h3><p>${x}</p>`;
    const maju = (i, n) => `<div class="t3-g"><button type="button" class="btn" data-f="mundur"${i ? "" : " disabled"}>Kembali</button><span class="t3-d" aria-hidden="true">${Array.from({ length: n }, (_, j) => `<i${j === i ? ' class="on"' : ""}></i>`).join("")}</span><button type="button" class="btn p" data-f="maju"${i < n - 1 ? "" : " disabled"}>Lanjut</button></div>`;
    /* keadaan tiap bagian sebagai teks: yang sama dengan label di ruang 3D dan peta 2D */
    const kondisi = st => st ? `<ul class="t3-z" aria-label="Keadaan saat ini">${Object.entries(st).map(([id, [t, l]]) => `<li class="l${l}"><span>${D.titik[id].t}</span><b>${t}</b></li>`).join("")}</ul>` : "";
    const P = {
      bagian() {
        const k = s.pilih; kini = { sorot: [k], garis: D.garis.filter(g => g.dari === k || g.ke === k).filter(g => !g.jenis).map(g => g.id), data: T().data, fokus: k };
        const tetangga = new Set(D.garis.filter(g => kini.garis.includes(g.id)).flatMap(g => [g.dari, g.ke])); kini.sorot = [k, ...[...tetangga].filter(x => x !== k)];
        return `<ol class="t3-o">${Object.entries(D.titik).map(([id, t], i) => { const on = id === k; return `<li${on ? ' class="on"' : ""}><button type="button" data-pilih="${id}" data-f="p-${id}" aria-expanded="${on}"><i>${i + 1}</i><b>${t.t}</b></button>${on ? `<dl>${t.isi.map((x, j) => `<dt>${D.baris[j]}</dt><dd>${x}</dd>`).join("")}</dl>` : ""}</li>` }).join("")}</ol>`;
      },
      tahap() {
        const L = T().tahap, t = L[s.tahap], c = t.pilih && s.cabang != null ? t.pilih[s.cabang] : null, x = kini = c || t;
        return kepala(`Tahap ${s.tahap + 1} dari ${L.length}`, x.t, x.x) + (t.pilih ? `<div class="t3-q">${t.pilih.map((p, i) => `<button type="button" data-cabang="${i}" data-f="c-${i}" aria-pressed="${s.cabang === i}">${p.a}</button>`).join("")}</div>` : "") + kondisi(x.status) + maju(s.tahap, L.length);
      },
      lapis() {
        const L = T().lapis, t = kini = L[s.lapis];
        return `<div class="t3-gn" role="group" aria-label="Lapisan gunung es">${L.map((l, i) => `<button type="button" data-lapis="${i}" data-f="l-${i}" aria-pressed="${i === s.lapis}"><b>${l.t}</b><span>${l.s}</span></button>`).join("")}</div><div class="t3-x"><h3 tabindex="-1">${t.t}</h3><p><b>${t.d}</b></p><p>${t.x}</p></div>`;
      },
      soal() {
        const L = T().soal; if (s.soal >= L.length) { kini = {}; return kepala("Selesai", `${s.benar} dari ${L.length} pilihanmu tepat`, "Kebiasaan yang dilatih di sini: pisahkan apa yang kamu lihat dan dengar dari tafsiranmu, periksa konteksnya, lalu tanyakan.") + `<div class="t3-g"><button type="button" class="btn p" data-f="ulang">Ulangi latihan</button></div>` }
        const t = kini = L[s.soal]; s.urut = s.urut || acak(t.c); const j = s.jawab;
        return kepala(`Situasi ${s.soal + 1} dari ${L.length}`, t.t, t.x) + `<div class="t3-q">${s.urut.map(i => `<button type="button" data-jawab="${i}" data-f="j-${i}"${j != null ? " disabled" : ""}${j === i ? ` class="${t.c[i][1] ? "ya" : "tdk"}"` : j != null && t.c[i][1] ? ' class="ya"' : ""}>${t.c[i][0]}</button>`).join("")}</div><div class="t3-u">${j == null ? "" : `<b>${t.c[j][1] ? "Pilihan yang tepat" : "Belum tepat"}</b><p>${t.c[j][2]}</p>`}</div>` + (j == null ? "" : `<div class="t3-g"><button type="button" class="btn p" data-f="soal">${s.soal < L.length - 1 ? "Situasi berikut" : "Lihat ringkasan"}</button></div>`);
      },
      cerita() {
        if (!s.st) s.st = E.start(C); const n = E.node(C, s.st);
        if (!n && !s.hasil) {
          const e = E.ending(C, s.st); kini = { data: { kamu: e.k[0], fajar: e.k[1] } };
          return kepala("Akhir percakapan", e.t, e.x) + `<ol class="t3-j">${s.st.log.map(l => { const c = C.nodes[l.node].c.find(x => x.id === l.id); return `<li class="${l.s >= 80 ? "ya" : "tdk"}"><b>${c.p}</b><span>${l.t}</span></li>` }).join("")}</ol><div class="t3-g"><button type="button" class="btn p" data-f="ulang">Ulangi percakapan</button></div>`;
        }
        const h = s.hasil, m = h ? C.nodes[h.dari] : n, c = h && h.ch, k = c ? c.k : m.k; s.urut = s.urut || acak(m.c);
        kini = { sorot: D.langkah ? ["fajar", "kamu"] : [], peta: m.langkah, data: { kamu: k[0], fajar: k[1] } };
        const ke = s.st.ids.length + (h ? 0 : 1), tepat = c && (c.s >= 80 ? ["ya", "Sesuai"] : c.s >= 55 ? ["tg", "Cukup, bisa lebih baik"] : ["tdk", "Kurang sesuai"]);
        return kepala(`Percakapan ${ke} dari 4`, D.langkah[m.langkah].s + ": " + D.langkah[m.langkah].t, m.x) + (c ? `<div class="t3-k"><p><b>Kamu</b>${c.t}</p><p><b>Fajar</b>${c.b}</p></div><div class="t3-u ${tepat[0]}"><b>${tepat[1]}: ${c.p}</b><p>${c.fb}</p></div><div class="t3-g"><button type="button" class="btn p" data-f="cerita">${E.done(s.st) ? "Lihat akhir percakapan" : "Lanjut"}</button></div>`
          : `<div class="t3-q" role="group" aria-label="Pilih responsmu">${s.urut.map(i => `<button type="button" data-ucap="${m.c[i].id}" data-f="u-${i}">${m.c[i].t}</button>`).join("")}</div>`);
      }
    };

    /* ---------- peta 2D ---------- */
    const LB = D.langkah ? 236 : 152, TG = D.langkah ? 62 : 58;
    const tepi = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.min((LB / 2 + 5) / Math.abs(dx || 1e-6), (TG / 2 + 5) / Math.abs(dy || 1e-6)); return [a[0] + dx * k, a[1] + dy * k] };
    function peta() {
      const nyala = s.sorot ? kini.peta ? [kini.peta] : kini.sorot || [] : [], G = D.garisLangkah || D.garis, aktif = kini.garis || [], stt = kini.status || {}, bisa = !D.langkah;
      const jalur = G.map(g => {
        const a = [N[g.dari].x, N[g.dari].y], b = [N[g.ke].x, N[g.ke].y], on = D.langkah || aktif.includes(g.id); let d, m;
        if (g.dari === g.ke) { d = `M${a[0] + 56} ${a[1] + TG / 2 + 4}c14 40 -52 40 -34 3`; m = [a[0] + 32, a[1] + TG / 2 + 47] }
        else { const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]), l = g.l || 0, c = g.c || [p[0] - (b[1] - a[1]) / L * l * 2, p[1] + (b[0] - a[0]) / L * l * 2], u = tepi(a, c), w = tepi(b, c); d = `M${u}Q${c} ${w}`; m = g.m || [(u[0] + 2 * c[0] + w[0]) / 4, (u[1] + 2 * c[1] + w[1]) / 4] }
        return `<g class="t3-e${on ? " on" : ""} ${g.jenis || ""}"><path d="${d}" marker-end="url(#t3-${on ? g.jenis || "on" : "of"})"/>${on && g.t ? `<text x="${Math.min(360, Math.max(60, m[0]))}" y="${m[1] + 4}">${g.t}</text>` : ""}</g>`;
      }).join("");
      p2.innerHTML = `<svg viewBox="0 14 420 372" role="group" aria-label="${D.peta}"><defs>${["of", "on", "kuat", "imbang"].map(m => `<marker id="t3-${m}" class="t3-mk ${m}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="${m === "of" ? 6 : 5}" markerHeight="${m === "of" ? 6 : 5}" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z"/></marker>`).join("")}</defs>${jalur}
        ${Object.entries(N).map(([id, t], i) => { const on = nyala.includes(id), st = t.s || (stt[id] || [])[0]; return `<g class="t3-t${on ? " on" : nyala.length ? " off" : ""} l${(stt[id] || [0, 0])[1]}" transform="translate(${t.x} ${t.y})"${bisa ? ` role="button" tabindex="0" data-pilih="${id}" data-f="m-${id}" aria-label="${t.t}${st ? ", " + st : ""}"` : ""}><rect x="${-LB / 2}" y="${-TG / 2}" width="${LB}" height="${TG}" rx="14"/><text y="${st ? -3 : 5}"${t.t.length > 15 && !D.langkah ? ' class="kc"' : ""}>${i + 1}. ${t.t}</text>${st ? `<text class="sk" y="17">${st}</text>` : ""}</g>` }).join("")}</svg>${D.legenda ? `<ul class="t3-lg">${D.legenda.map(([j, t]) => `<li class="${j}">${t}</li>`).join("")}</ul>` : ""}`;
    }

    /* ---------- label di atas ruang 3D ---------- */
    const lb = {}; Object.entries(D.titik).forEach(([id, t], i) => { const b = document.createElement(D.langkah ? "span" : "button"); if (!D.langkah) { b.type = "button"; b.dataset.pilih = id } b.className = "t3-lb"; b.innerHTML = `${D.langkah ? "" : `<i>${i + 1}</i>`}<b>${t.t}</b><em></em>`; h3.append(b); lb[id] = b });
    function label() {
      const on = kini.sorot || [], stt = kini.status || {};
      for (const id in lb) { const [t, l] = stt[id] || ["", 0], b = lb[id]; b.className = `t3-lb l${l}${s.sorot && on.length && !on.includes(id) ? " off" : ""}${kini.fokus === id ? " on" : ""}`; q("em", b).textContent = t; if (!D.langkah) b.setAttribute("aria-label", D.titik[id].t + (t ? ", " + t : "")) }
    }

    /* ---------- gambar ulang ---------- */
    function terap() { label(); if (s.md === 2) peta(); mesin && mesin.atur(s.sorot ? kini : { ...kini, sorot: [], garis: [] }) }
    /* umpan balik dibacakan lewat satu wilayah tetap; wilayah yang dibuat ulang bersama panelnya tidak selalu dibacakan pembaca layar */
    const ucap = sel => { siar.textContent = qa(sel, panel).map(e => e.textContent.trim()).join(" ") };
    function gambar(judul) {
      siar.textContent = "";
      const a = document.activeElement, f = a && B.contains(a) ? a.dataset.f : null;
      panel.innerHTML = P[T().jenis](); panel.dataset.j = T().jenis; panel.classList.remove("masuk"); void panel.offsetWidth; panel.classList.add("masuk");
      qa("[data-tab]", B).forEach((b, i) => b.setAttribute("aria-pressed", i === s.tab)); terap();
      if (!f && !judul) return; const e = !judul && f && q(`[data-f="${f}"]:not(:disabled)`, B); (e || q("h3", panel) || a).focus({ preventScroll: true });
    }
    const pilih = id => { if (D.langkah) return; s.pilih = id; s.tab = D.tab.findIndex(t => t.jenis === "bagian"); gambar() };
    B.addEventListener("click", e => {
      const b = e.target.closest("button,[data-pilih]"); if (!b || !B.contains(b)) return; const d = b.dataset;
      if (d.tab) { s.tab = +d.tab; gambar() } else if (d.md) mode(+d.md); else if (d.pilih) pilih(d.pilih); else if (d.km) km(d.km);
      else if (d.cabang) { s.cabang = +d.cabang; gambar(); ucap("h3, h3 + p") } else if (d.lapis) { s.lapis = +d.lapis; gambar(); ucap(".t3-x > *") }
      else if (d.jawab) { s.jawab = +d.jawab; if (T().soal[s.soal].c[s.jawab][1]) s.benar++; gambar(); ucap(".t3-u > *"); q('[data-f="soal"]', panel).focus({ preventScroll: true }) }
      else if (d.ucap) { const dari = s.st.node, r = E.choose(C, s.st, d.ucap); s.st = r.st; s.hasil = { dari, ch: r.ch }; gambar(); ucap(".t3-k p:last-child, .t3-u > *"); q('[data-f="cerita"]', panel).focus({ preventScroll: true }) }
      else if (d.f === "maju" || d.f === "mundur") { s.tahap += d.f === "maju" ? 1 : -1; s.cabang = null; gambar(true) }
      else if (d.f === "soal") { s.soal++; s.jawab = s.urut = null; gambar(true) } else if (d.f === "cerita") { s.hasil = s.urut = null; gambar(true) }
      else if (d.f === "ulang") { Object.assign(s, { soal: 0, jawab: null, urut: null, benar: 0, st: null, hasil: null }); gambar(true) }
      else if (d.f === "coba") { setuju = true; mode(3); r3.focus({ preventScroll: true }) }
    });
    B.addEventListener("keydown", e => {
      if (e.target.matches("g[data-pilih]") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pilih(e.target.dataset.pilih) }
      if (e.target !== r3 || e.ctrlKey || e.metaKey || e.altKey || !mesin) return;
      const f = { ArrowLeft: () => mesin.putar(-.22, 0), ArrowRight: () => mesin.putar(.22, 0), ArrowUp: () => mesin.putar(0, .12), ArrowDown: () => mesin.putar(0, -.12), "+": () => mesin.zoom(.84), "=": () => mesin.zoom(.84), "-": () => mesin.zoom(1.19), 0: () => mesin.reset() }[e.key]; if (f) { e.preventDefault(); e.stopPropagation(); f() }
    });
    function km(a) { if (a === "sorot") { s.sorot = !s.sorot; q('[data-km="sorot"]', B).setAttribute("aria-pressed", s.sorot); terap(); return } if (mesin) ({ kiri: () => mesin.putar(-.3, 0), kanan: () => mesin.putar(.3, 0), dekat: () => mesin.zoom(.82), jauh: () => mesin.zoom(1.22), awal: () => mesin.reset() })[a]() }

    /* ---------- pindah tampilan dan pemuatan ---------- */
    function mode(m) {
      s.md = m; qa("[data-md]", B).forEach(b => b.setAttribute("aria-pressed", +b.dataset.md === m)); r3.hidden = m === 2; p2.hidden = m === 3; B.classList.toggle("dua", m === 2);
      pesan.innerHTML = m === 3 && memuat ? "<p>Menyiapkan ruang 3D</p>" : ""; if (m === 3 && !mesin) { setuju = true; muat() } terap();
    }
    function putus(e) {
      console.warn("[3D]", e && e.message || e); const fk = document.activeElement, f = r3.contains(fk) || pesan.contains(fk); gagal = true; memuat = false; if (mesin) { mesin.lepas(); mesin = null } mode(2);
      pesan.innerHTML = `<p><b>Ruang 3D belum bisa ditampilkan.</b> ${navigator.onLine === false ? "Kamu sedang offline." : "Perangkat atau koneksimu mungkin tidak mendukungnya."} Peta 2D memuat isi yang sama.</p><button type="button" class="btn" data-f="coba">Coba lagi</button>`; if (f) q("button", pesan).focus({ preventScroll: true });
    }
    async function muat() {
      if (memuat || mesin) return; memuat = true; gagal = false; B.classList.add("muat");
      try {
        await unduh((i, n) => { if (s.md === 3) pesan.innerHTML = `<p>Menyiapkan ruang 3D, ${i + 1} dari ${n} berkas</p><progress max="${n}" value="${i}" aria-label="Kemajuan pemuatan ruang 3D"></progress>` });
        if (!hidup()) return; if (s.md === 2) return;
        mesin = GL3DM.buat(r3, GL3DADEGAN[D.adegan], { garis: D.garis, saatPilih: pilih, saatPutus: () => putus("konteks WebGL hilang"), saatGambar: pr => { for (const id in lb) { const [x, y] = pr(id), b = lb[id], w = b.offsetWidth / 2 + 4; b.style.transform = `translate(${Math.min(r3.clientWidth - w, Math.max(w, x)).toFixed(1)}px,${Math.max(22, y).toFixed(1)}px) translate(-50%,-50%)` } } });
        pesan.innerHTML = ""; r3.classList.add("siap"); terap(); mesin.reset();
      } catch (e) { if (hidup() && s.md === 3) putus(e) } finally { memuat = false; B.classList.remove("muat") }
    }
    const hidup = () => B.isConnected && !!B.offsetParent;
    const lepas = () => { if (mesin) { mesin.lepas(); mesin = null; r3.classList.remove("siap") } };

    /* mulai mengunduh saat hampir terlihat; dilepas saat halamannya ditinggalkan */
    const hemat = navigator.connection && navigator.connection.saveData;
    const io = new IntersectionObserver(es => { const e = es[es.length - 1]; if (!hidup()) { lepas(); if (!B.isConnected) akhir(); return } if (e.isIntersecting && s.md === 3 && !mesin && !gagal) { if (hemat && !setuju) { pesan.innerHTML = `<p>Mode hemat data aktif. Ruang 3D perlu mengunduh sekitar 165 KB.</p><button type="button" class="btn" data-f="coba">Muat ruang 3D</button>` } else muat() } }, { rootMargin: "300px 0px" });
    io.observe(B); const pindah = () => setTimeout(() => { if (!hidup()) { lepas(); if (!B.isConnected) akhir() } }, 700); addEventListener("hashchange", pindah);
    const akhir = () => { io.disconnect(); removeEventListener("hashchange", pindah) };
    B._t3 = { info: () => mesin && mesin.info(), putus, s }; gambar();
  }
  return { html, pasang };
})();
