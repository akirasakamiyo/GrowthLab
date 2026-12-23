/* ==================================================================
   CAPAIAN PEMBELAJARAN (2026-12-24): menghubungkan tujuan, materi, latihan, dan bukti hasil belajar.
   Pemetaan TIDAK ditulis ulang di sini. Semuanya diturunkan dari data yang sudah ada, jadi ikut berubah bila soal ditambah:
     tujuan  : COURSE.chapters[i].l[j].abcd (satu tujuan ABCD per pelajaran, js/03-data.js)
     materi  : pelajaran i-j itu sendiri
     latihan : QUIZ (b, l), DND (les), SIM (les), CEK (b, l), dan GLUJI_DATA["i-j"]

   ATURAN STATUS (satu tujuan = satu pelajaran)
     0 belum     : pelajaran belum pernah dibuka
     1 sedang    : pelajaran sudah dibuka, belum ditandai selesai
     2 materi    : ditandai selesai, belum ada hasil kuis untuk tujuan ini
     3 dinilai   : soal kuis untuk tujuan ini sudah dikerjakan, hasil terbaiknya di bawah batas lulus
     4 tercapai  : hasil terbaik soal kuis untuk tujuan ini mencapai batas lulus GLD.PASS_MCQ (batas lulus kuis yang sudah ditetapkan)
   Hanya kuis pilihan ganda yang menentukan status 3 dan 4, karena hanya itu yang punya batas lulus dan dinilai sistem per pelajaran.
   Uji pemahaman (memuat penilaian diri), drag & drop, dan simulasi (menilai gabungan beberapa pelajaran) ditampilkan sebagai bukti pendukung.

   PENYIMPANAN "gl-capai": {v:1, q:{"i-j":{b,n,t}}, buka:{"i-j":t}, akhir:"i-j"}
     q = hasil terbaik per pelajaran, buka = kapan pelajaran pertama dibuka, akhir = pelajaran yang terakhir dibaca
   ================================================================== */
window.GLCAP = (() => {
  const KEY = "gl-capai", STATUS = [
    ["belum", "Belum dipelajari", "Pelajarannya belum dibuka."],
    ["sedang", "Sedang dipelajari", "Pelajaran sudah dibuka, tapi belum ditandai selesai."],
    ["materi", "Materi selesai, belum dievaluasi", "Pelajaran selesai, tapi soal kuisnya belum dikerjakan, jadi penguasaannya belum bisa dinilai."],
    ["dinilai", "Sudah dievaluasi, belum tercapai", "Hasil kuis untuk tujuan ini masih di bawah batas lulus."],
    ["tercapai", "Tujuan tercapai", "Hasil kuis untuk tujuan ini mencapai batas lulus."]];
  const isObj = x => !!x && typeof x === "object" && !Array.isArray(x);
  const kunci = k => typeof k === "string" && /^\d+-\d+$/.test(k) && !!pel(k);
  const pel = k => { const [i, j] = k.split("-").map(Number), c = GLD.COURSE.chapters[i]; return c && c.l[j] ? { i, j, k, ch: c, l: c.l[j] } : null };
  /* bagian yang rusak dibuang, tidak pernah melempar error */
  function bersih(d) {
    const o = { v: 1, q: {}, buka: {}, akhir: null }; if (!isObj(d)) return o;
    if (isObj(d.q)) for (const k in d.q) { const x = d.q[k]; if (kunci(k) && isObj(x) && x.n > 0 && x.b >= 0 && x.b <= x.n) o.q[k] = { b: x.b, n: x.n, t: +x.t || 0 } }
    if (isObj(d.buka)) for (const k in d.buka) if (kunci(k) && +d.buka[k] > 0) o.buka[k] = +d.buka[k];
    if (kunci(d.akhir)) o.akhir = d.akhir;
    return o;
  }
  let mem = null;   /* dipakai bila browser memblokir penyimpanan */
  const load = () => { try { return bersih(JSON.parse(localStorage.getItem(KEY) || "null") || mem) } catch (e) { return bersih(mem) } };
  const save = d => { mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); return true } catch (e) { return false } };

  const selesai = () => { try { const a = JSON.parse(localStorage.getItem("mer-done") || "[]"); return new Set(Array.isArray(a) ? a : []) } catch (e) { return new Set() } };
  const soal = (i, j) => GLD.QUIZ.filter(q => q.b === i && q.l === j).length;
  const punya = (x, i, j) => (x.les || []).some ? (Array.isArray(x.les[0]) ? x.les.some(([a, b]) => a === i && b === j) : x.les[0] === i && x.les[1] === j) : false;

  /* peta lengkap: satu entri per tujuan, dengan status dan buktinya */
  function semua() {
    const d = load(), sd = selesai(), L = GLX.load(), uji = window.GLUJI ? GLUJI.load() : {}, P = GLD.PASS_MCQ;
    /* hasil sebelum fitur ini ada hanya menyimpan skor total; skor 100 berarti semua soal di dalamnya benar */
    const penuh = i => [L.kuis.best.all, L.kuis.best["b" + i]].find(x => x && x.score === 100);
    return GLD.COURSE.chapters.flatMap((ch, i) => ch.l.map((l, j) => {
      const k = i + "-" + j, n = soal(i, j), pn = penuh(i), q = pn ? { b: n, n, t: pn.t } : d.q[k] || null, pct = q ? q.b / q.n * 100 : null;
      const s = q ? pct >= P ? 4 : 3 : sd.has(k) ? 2 : d.buka[k] ? 1 : 0;
      return { i, j, k, ch, l, s, q, pct, soal: n, selesai: sd.has(k), uji: isObj(uji) && isObj(uji[k]) && typeof uji[k].label === "string" ? uji[k] : null,
        dnd: GLD.DND.filter(x => punya(x, i, j)).map(x => ({ id: x.id, t: x.t, best: (L.dnd[x.id] || {}).best || null })),
        sim: GLD.SIM.filter(x => punya(x, i, j)).map(x => ({ id: x.id, t: x.t, best: (L.sim[x.id] || {}).best || null })) };
    }));
  }

  /* salah = [[b, l], ...] dari hasil kuis; mengelompokkan per pelajaran supaya jelas apa yang perlu dibaca lagi */
  const kelompok = salah => { const m = new Map(); salah.forEach(([b, l]) => m.set(b + "-" + l, (m.get(b + "-" + l) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([k, n]) => Object.assign(pel(k), { n, soal: soal(...k.split("-").map(Number)) })) };
  function ulasHTML(salah, n) {
    const A = kelompok(salah);
    if (!A.length) return `<section class="ul"><h3 class="ul-h">Yang perlu dipelajari lagi</h3><p>Tidak ada. Semua ${n} soal kamu jawab benar.</p></section>`;
    return `<section class="ul"><h3 class="ul-h">Yang perlu dipelajari lagi</h3><p>Dari soal yang belum tepat, ini pelajaran yang paling membantu. Baca lagi, lalu coba kuisnya sekali lagi.</p>
      <ul class="ul-l">${A.map(x => `<li><div><b>${x.l.t}</b><span>${x.n} dari ${x.soal} soal belum tepat</span><p>Tujuannya: kamu mampu ${x.l.abcd.b}.</p></div><a class="btn" href="#/lesson/${x.k}">Baca lagi<span class="gl-siar"> ${x.l.t}</span></a></li>`).join("")}</ul></section>`;
  }

  /* pencatat: hasil kuis per pelajaran dan pelajaran yang dibuka */
  addEventListener("DOMContentLoaded", () => {
    window.GLG && GLG.on("quiz", ({ m, wrong }) => {
      const d = load(), bab = m === "all" ? null : +m.slice(1), W = {}; wrong.forEach(([b, l]) => W[b + "-" + l] = (W[b + "-" + l] || 0) + 1);
      GLD.COURSE.chapters.forEach((ch, i) => { if (bab == null || bab === i) ch.l.forEach((_, j) => {
        const k = i + "-" + j, n = soal(i, j), b = n - (W[k] || 0), o = d.q[k]; if (n && (!o || b / n >= o.b / o.n)) d.q[k] = { b, n, t: Date.now() } }) });
      save(d);
    });
    const buka = () => { const m = location.hash.match(/^#\/lesson\/(\d+-\d+)$/); if (!m || !kunci(m[1])) return; const [i, j] = m[1].split("-").map(Number); if (typeof locked === "function" && locked(i, j)) return;
      const d = load(); if (d.akhir === m[1] && d.buka[m[1]]) return; d.buka[m[1]] = d.buka[m[1]] || Date.now(); d.akhir = m[1]; save(d) };
    addEventListener("hashchange", buka); buka();
  });
  return { KEY, STATUS, load, bersih, semua, pel, kelompok, ulasHTML };
})();
