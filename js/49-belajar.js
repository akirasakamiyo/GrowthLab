/* ==================================================================
   ALUR BELAJAR (2026-12-24): halaman Tujuan (#/tujuan) dan Progres (#/progres), penunjuk tahap, dan tombol antartahap.
   Urutan: Beranda, Tujuan, Peta konsep, Materi, Latihan, Progres. Data capaian dari js/38-capaian.js.
   Dipanggil renderPage() di js/09-app.js; hero(), sec(), dan A_() juga dari sana.
   ================================================================== */
window.GLBELAJAR = (() => {
  const TAHAP = [["tujuan", "Tujuan", "#/tujuan"], ["peta", "Peta konsep", "#/peta"], ["course", "Materi", "#/course"], ["latihan", "Latihan", "#/latihan"], ["progres", "Progres", "#/progres"]];
  const AJAK = { tujuan: "Tujuan pembelajaran", peta: "Lanjut ke Peta konsep", course: "Lanjut ke Materi", latihan: "Lanjut ke Latihan", progres: "Lihat Progres" };
  const PANAH = d => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d > 0 ? "M2 8h12M9 3l5 5-5 5" : "M14 8H2M7 3L2 8l5 5"}"/></svg>`;
  /* penunjuk tahap: hanya menunjukkan posisi, bukan "selesai", karena membuka halaman bukan bukti belajar */
  const tahap = k => { const n = TAHAP.findIndex(x => x[0] === k);
    return `<nav class="thp" aria-label="Tahap belajar"><ol>${TAHAP.map(([s, t, h], i) => `<li${i === n ? ' class="on"' : ""}><a href="${h}"${i === n ? ' aria-current="step"' : ""}><i aria-hidden="true">${i + 1}</i><span>${t}</span></a></li>`).join("")}</ol></nav>` };
  const kepala = (k, eyebrow) => tahap(k) + `<p class="mono thp-e"${eyebrow === "Learning objectives" ? ' lang="en"' : ""}>${eyebrow}</p>`;
  const antar = k => { const n = TAHAP.findIndex(x => x[0] === k), a = TAHAP[n - 1], b = TAHAP[n + 1];
    return `<nav class="thn" aria-label="Pindah tahap belajar">${a ? `<a class="btn" href="${a[2]}">${PANAH(-1)} ${a[1]}</a>` : `<a class="btn" href="#/">${PANAH(-1)} Beranda</a>`}${b ? `<a class="btn p" href="${b[2]}">${AJAK[b[0]]} ${PANAH(1)}</a>` : ""}</nav>` };

  /* satu tujuan ABCD yang mencakup ketiga bab (permintaan pengguna 2026-12-15), sebelumnya di bawah peta konsep */
  const UTAMA = () => ({ abcd: { c: `Setelah mempelajari ${total} pelajaran GrowthLab dan mengerjakan latihan soal serta simulasi kasus kerja`, a: "peserta didik SMK kelas XII dan <i>fresh graduate</i>",
    b: "menerapkan soft skill pengelolaan diri, kecerdasan emosional, dan keterampilan berpikir untuk menghadapi proses rekrutmen dan dunia kerja",
    d: `dengan nilai akhir minimal ${GLD.KATEGORI[1][1]} (kategori ${GLD.KATEGORI[1][0]}) dan nilai pilihan ganda minimal ${GLD.PASS_MCQ}` } });
  const besar = s => s.charAt(0).toUpperCase() + s.slice(1);

  function tujuan() {
    return hero("#f3ead6", kepala("tujuan", "Learning objectives"), "", "Tujuan <em>pembelajaran</em>", "Kenali dulu apa yang akan bisa kamu lakukan setelah belajar di sini. Dari tujuan ini, kamu lanjut ke peta konsep, materi, latihan, lalu melihat progresmu.",
        A_("#/peta", "Lanjut ke Peta konsep", "p"), frV(CO[0], "tujuan", "Video 30 detik: tujuan belajar GrowthLab"))
      + sec("#fbf6ea", "#f3ead6", `<h2 class="rv">Tujuan utama</h2><p class="rv lead2">Satu tujuan yang mencakup seluruh isi GrowthLab. Warnanya menandai siapa yang belajar, kemampuan yang dituju, kondisinya, dan ukuran hasilnya.</p>${abcdKey}
        <p class="rv tj-one">${abcd(UTAMA())}</p>
        <h2 class="rv" style="margin-top:44px">Yang akan kamu kuasai</h2>
        <ol class="tjk">${C.chapters.map((ch, i) => `<li class="rv" style="--d:${i * .06}s"><span class="tjk-n" aria-hidden="true">${i + 1}</span><div><h3>${esc(ch.t)}</h3><p>${esc(ch.d)}</p>
          <details><summary>${ch.l.length} tujuan pelajaran</summary><ol>${ch.l.map((l, j) => `<li><span>${besar(l.abcd.b)}.</span> <a href="#/lesson/${i}-${j}">${esc(l.t)}</a></li>`).join("")}</ol></details></div></li>`).join("")}</ol>${antar("tujuan")}`);
  }

  /* ---------- Progres ---------- */
  const IK = { belum: '<circle cx="12" cy="12" r="8" stroke-dasharray="3 3.3"/>', sedang: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>', materi: '<path d="M5 5.5c3-.6 5.3 0 7 1.5 1.7-1.5 4-2.1 7-1.5v12c-3-.6-5.3 0-7 1.5-1.7-1.5-4-2.1-7-1.5zM12 7v12"/>',
    dinilai: '<path d="M19 12a7 7 0 1 1-2.2-5.1"/><path d="M19 4v4h-4"/>', tercapai: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.8L16 9.5"/>' };
  const ikon = k => `<svg class="cp-i" viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`;
  const pil = s => { const [k, t] = GLCAP.STATUS[s]; return `<span class="cp-s cp-${k}">${ikon(k)}${t}</span>` };
  const angka = v => String(Math.round(v * 10) / 10).replace(".", ",");
  const tgl = t => t ? new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";

  /* langkah berikutnya: satu saran, dari keadaan nyata, urut dari yang paling mendesak */
  function langkah(A) {
    const S = GLX.load(), ulang = A.filter(x => x.s === 3).sort((a, b) => a.pct - b.pct);
    if (!A.some(x => x.s)) return ["Mulai pelajaran pertama", "Belum ada pelajaran yang dibuka. Mulai dari yang paling awal, sekitar 3 menit baca.", "#/lesson/0-0", "Buka pelajaran 1"];
    const bab = C.chapters.findIndex((_, i) => A.filter(x => x.i === i).every(x => x.selesai) && A.some(x => x.i === i && x.s === 2));
    if (ulang.length) { const x = ulang[0]; return [`Pelajari lagi: ${esc(x.l.t)}`, `Baru ${x.q.b} dari ${x.q.n} soal kuisnya yang tepat. Tujuannya: kamu mampu ${x.l.abcd.b}.`, "#/lesson/" + x.k, "Baca lagi", `#/latihan/kuis/b${x.i}`, `Ulangi Kuis Bab ${x.i + 1}`] }
    if (bab >= 0 && A.some(x => x.i === bab && x.lama)) return [`Ulangi Kuis Bab ${bab + 1} sekali`, "Kuisnya pernah kamu kerjakan sebelum hasil per tujuan dicatat, jadi yang tersimpan hanya skor totalnya. Kerjakan sekali lagi supaya tiap tujuan bisa dinilai. Skor terbaikmu tidak hilang.", `#/latihan/kuis/b${bab}`, `Buka Kuis Bab ${bab + 1}`];
    if (bab >= 0) return [`Kerjakan Kuis Bab ${bab + 1}`, `Materi ${esc(C.chapters[bab].t)} sudah selesai, tapi penguasaannya belum dinilai. Kuis ini mengukur tiap tujuan di bab itu.`, `#/latihan/kuis/b${bab}`, `Buka Kuis Bab ${bab + 1}`];
    if (done.size < total) { const [i, j] = nextUp(); return [`Lanjutkan: ${esc(C.chapters[i].l[j].t)}`, `Pelajaran ${j + 1} dari ${C.chapters[i].l.length} di Bab ${i + 1}, ${esc(C.chapters[i].t)}.`, `#/lesson/${i}-${j}`, "Lanjutkan belajar"] }
    if (GLX.hitung(S).akhir == null) return ["Lengkapi latihan untuk nilai akhir", "Semua pelajaran sudah selesai. Kerjakan kuis Gabungan, drag &amp; drop, dan ketiga simulasi.", "#/latihan", "Buka Latihan"];
    return ["Semua tujuan sudah tercapai", "Kamu bisa mengulang simulasi untuk mencoba akhir cerita lain, atau mengunduh sertifikat di Perjalanan karier.", "#/latihan/sim", "Ulangi simulasi"];
  }

  const bukti = x => [
    x.q ? `Kuis: ${x.q.b} dari ${x.q.n} soal tepat (${angka(x.pct)}%)` : x.lama ? "Kuis: pernah dikerjakan, tapi waktu itu rincian per tujuan belum dicatat" : `Kuis: belum dikerjakan (${x.soal} soal)`,
    x.uji ? `Uji pemahaman: ${esc(x.uji.label)}` : "",
    ...x.dnd.filter(d => d.best).map(d => `Drag &amp; drop “${esc(d.t)}”: ${d.best.benar} dari ${d.best.n} tepat`),
    ...x.sim.filter(d => d.best).map(d => `Simulasi “${esc(d.t)}”: skor ${angka(d.best.score)}`)].filter(Boolean);

  function riwayat() {
    const d = GLX.load(), nmQ = m => m === "all" ? "Kuis Gabungan" : `Kuis Bab ${+m.slice(1) + 1}`;
    return [...d.kuis.hist.map(h => [h.t, nmQ(h.m), `${angka(h.score)}, ${h.benar} dari ${h.n} benar`, h.score >= GLD.PASS_MCQ ? "Lulus" : "Belum lulus"]),
      ...GLD.SIM.flatMap(s => ((d.sim[s.id] || {}).hist || []).map(h => [h.t, "Simulasi: " + esc(s.t), "Skor " + angka(h.score), GLD.LEVEL[GLS.score.pita(h.score)][0]])),
      ...GLD.DND.filter(s => d.dnd[s.id]).map(s => { const b = d.dnd[s.id].best; return [b.t, "Drag &amp; drop: " + esc(s.t), `Terbaik ${b.benar} dari ${b.n} tepat`, b.benar === b.n ? "Semua tepat" : "Bisa diulang"] })].sort((a, b) => b[0] - a[0]);
  }

  function progres() {
    const A = GLCAP.semua(), n = s => A.filter(x => x.s === s).length, capai = n(4), nilai = capai + n(3), [t, d, h, tb, h2, tb2] = langkah(A), R = riwayat(), H = GLX.hitung(), p = done.size / total;
    const U = A.filter(x => x.s === 3).sort((a, b) => a.pct - b.pct), buka1 = C.chapters.findIndex((_, i) => A.some(x => x.i === i && x.s < 4));
    const ringkas = `<div class="rv pg-r"><div class="ring" style="--p:${p}"><i>${Math.round(p * 100)}%</i></div><dl><div><dt>Pelajaran selesai</dt><dd>${done.size} dari ${total}</dd></div><div><dt>Tujuan sudah dinilai</dt><dd>${nilai} dari ${A.length}</dd></div><div><dt>Tujuan tercapai</dt><dd>${capai} dari ${A.length}</dd></div><div><dt>Nilai akhir</dt><dd>${H.akhir == null ? "Belum ada" : angka(H.akhir)}</dd></div></dl></div>`;
    return hero("#f3ead6", kepala("progres", "Hasil belajarmu"), "", "Progres <em>pembelajaran</em>", "Halaman ini menunjukkan apa yang sudah kamu pelajari, apa yang sudah terbukti lewat kuis, dan apa yang perlu diulang.", A_(h, tb, "p") + (h2 ? A_(h2, tb2) : ""), ringkas)
      + sec("#fbf6ea", "#f3ead6", `<div class="pg-n rv"><span class="mono">Langkah berikutnya</span><h2>${t}</h2><p>${d}</p></div>
        <h2 class="rv" id="capaian" style="margin-top:44px">Status tujuan pembelajaran</h2>
        <p class="rv lead2">Menyelesaikan materi belum berarti menguasainya. Sebuah tujuan dihitung tercapai kalau hasil terbaikmu di soal kuis untuk tujuan itu mencapai batas lulus ${GLD.PASS_MCQ}.</p>
        <ul class="cp-k rv">${GLCAP.STATUS.map(([k, x], s) => `<li class="cp-${k}">${ikon(k)}<span>${x}</span><b>${n(s)}</b></li>`).join("")}</ul>
        ${C.chapters.map((ch, i) => { const B = A.filter(x => x.i === i); return `<details class="cp-b rv"${i === Math.max(0, buka1) ? " open" : ""}><summary><h3>Bab ${i + 1}: ${esc(ch.t)}</h3><span>${B.filter(x => x.s === 4).length} dari ${B.length} tujuan tercapai</span></summary><ol>${B.map(x => { const lk = locked(x.i, x.j) && !x.selesai;
          return `<li><div class="cp-t">${pil(x.s)}<p>${besar(x.l.abcd.b)}.</p></div><div class="cp-e"><ul>${bukti(x).map(y => `<li>${y}</li>`).join("")}</ul><p>${lk ? `Materi: ${esc(x.l.t)} (terkunci, selesaikan pelajaran sebelumnya dulu)` : `Materi: <a href="#/lesson/${x.k}">${esc(x.l.t)}</a>`}${B.every(y => y.selesai) ? `, latihan: <a href="#/latihan/kuis/b${i}">Kuis Bab ${i + 1}</a>` : ""}</p></div></li>` }).join("")}</ol></details>` }).join("")}
        ${U.length ? `<h2 class="rv" style="margin-top:44px">Perlu dipelajari lagi</h2><p class="rv lead2">Diurutkan dari hasil kuis yang paling rendah. Tidak apa-apa, ini gunanya latihan.</p><ul class="ul-l rv">${U.map(x => `<li><div><b>${esc(x.l.t)}</b><span>${x.q.b} dari ${x.q.n} soal tepat, terakhir membaik ${tgl(x.q.t)}</span></div><span class="ul-a"><a class="btn" href="#/lesson/${x.k}">Baca lagi<span class="gl-siar"> ${esc(x.l.t)}</span></a><a class="btn" href="#/latihan/kuis/b${x.i}">Kuis Bab ${x.i + 1}</a></span></li>`).join("")}</ul>` : ""}
        <h2 class="rv" style="margin-top:44px">Riwayat latihan</h2>${R.length ? `<div class="pg-h rv" role="region" aria-label="Riwayat latihan" tabindex="0"><table><thead><tr><th scope="col">Latihan</th><th scope="col">Hasil</th><th scope="col">Keterangan</th><th scope="col">Tanggal</th></tr></thead><tbody>${R.slice(0, 15).map(([w, a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td><td>${tgl(w)}</td></tr>`).join("")}</tbody></table></div>${R.length > 15 ? `<p class="lead2">Menampilkan 15 yang terbaru dari ${R.length}.</p>` : ""}`
          : `<p class="rv lead2">Belum ada latihan yang dikerjakan. Hasil kuis, drag &amp; drop, dan simulasi akan muncul di sini.</p>`}
        <div class="pg-x rv"><div><h3>Nilai akhir</h3><p>${H.akhir == null ? "Muncul setelah kuis Gabungan, drag &amp; drop, dan ketiga simulasi selesai." : `Nilaimu ${angka(H.akhir)}, kategori ${esc(GLD.KATEGORI[H.ki][0])}.`}</p><button type="button" class="btn" data-nilai>Lihat rincian nilai</button></div>
          <div><h3>Simpan progresmu</h3><p>Progres hanya ada di browser ini. Unduh cadangan sebelum ganti perangkat atau menghapus data browser.</p><button type="button" class="btn" data-ke="st-cadangan">Buka cadangan data</button></div></div>${antar("progres")}`);
  }

  /* buka halaman lain lalu gulir ke bagiannya setelah transisi selesai */
  function ke(rute, id) {
    const go = () => { const e = document.getElementById(id); if (e && !e.closest("[hidden]")) GLGERAK.gulir(e, { offset: innerWidth <= 760 ? -96 : -24 }) };
    if (location.hash === rute) go(); else { location.hash = rute; setTimeout(go, 520) }
  }
  document.addEventListener("click", e => { if (e.target.closest("[data-nilai]")) ke("#/latihan", "nilai-sec"); const b = e.target.closest("[data-ke]"); if (b) ke("#/pengaturan", b.dataset.ke) });
  return { TAHAP, tujuan, progres, tahap, kepala, antar, ke };
})();
