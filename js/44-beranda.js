/* Beranda (Dunia Pixel, 2026-12-25, permintaan Rifa): layar pertama adalah peta petualangan (js/59-peta-petualangan.js), di bawahnya daftar pelajaran biasa dan video perkenalan.
   Data hanya dibaca dari yang sudah ada: done/C/nextUp/locked (js/09-app.js), GLK.latLock, gl-ui.nama (Pengaturan). */
window.GLDASH = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const sv = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC = { arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'), check: sv('<path d="M5 12l5 5 9-10"/>'), lock: sv('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), play: sv('<path d="M8 5l11 7-11 7z"/>'), down: sv('<path d="M12 5v14M6 13l6 6 6-6"/>') };
  const nama = () => { try { return ((JSON.parse(localStorage.getItem("gl-ui") || "{}").nama || "") + "").trim().split(/\s+/)[0] } catch (e) { return "" } };

  function sapa() {
    const nol = !done.size, all = done.size >= total, [i, j] = nextUp(), ch = C.chapters[i], L = ch.l[j], sisa = ch.l.length - chCount(i), nm = nama();
    const [hi, a, b, p, t, h] = nol ? ["Halo, aku Labi! Yuk belajar bareng.", "Kenali diri,", "baru lamar kerja.", "15 pelajaran singkat, latihan soal, dan simulasi kasus kerja. Ikuti jalannya dari pulau pertama.", "Mulai belajar", "#/tujuan"]
      : all ? [nm ? `Halo, ${esc(nm)}.` : "Selamat datang lagi.", "Semua materi", "sudah tuntas.", "Sekarang kerjakan latihan dan simulasi untuk membuka nilai akhir dan sertifikatmu.", "Buka latihan", "#/latihan"]
        : [nm ? `Halo, ${esc(nm)}.` : "Selamat datang lagi.", "Lanjut ke", esc(L.t) + ".", sisa > 1 ? `Tinggal ${sisa} pelajaran lagi untuk membuka Kuis Bab ${i + 1}.` : `Ini pelajaran terakhir sebelum Kuis Bab ${i + 1} terbuka.`, "Lanjutkan pelajaran", `#/lesson/${i}-${j}`];
    return `<p class="rb-hi">${hi}</p><h1><span>${a}</span> <span class="y">${b}</span></h1><p class="rb-p">${p}</p><a class="btn p rb-cta" href="${h}">${t}${IC.arrow}</a>`;
  }
  function daftar() {
    const [ni, nj] = nextUp(), all = done.size >= total; let n = 0;
    return `<div class="wrap"><div class="rb-dk"><h2 id="rb-daftar">Daftar pelajaran</h2><p>Urutannya sama dengan di peta. Pelajaran terbuka satu per satu.</p></div><div class="rb-bab">${C.chapters.map((c, i) => {
      const Q = GLK.latLock("kuis", "b" + i), k = chCount(i), sisa = c.l.length - k;
      return `<section><div class="rb-kop"><canvas data-pita="${i}" data-w="130" data-h="44" aria-hidden="true"></canvas></div><h3><a href="#/course/${i + 1}">${esc(c.t)}</a><small>${k} dari ${c.l.length}</small></h3><ol>${c.l.map((L, j) => { n++;
        const key = i + "-" + j, d = done.has(key), now = !all && i === ni && j === nj, lk = locked(i, j), isi = `<i>${d ? IC.check : lk ? IC.lock : IC.play}</i><span>${esc(L.t)}</span>${now ? "<b>Berikutnya</b>" : d ? '<em class="sr">selesai</em>' : lk ? '<em class="sr">terkunci</em>' : ""}`;
        return `<li class="${d ? "ok" : now ? "skr" : lk ? "kc" : ""}">${lk ? `<span class="rb-br">${isi}</span>` : `<a class="rb-br" href="#/lesson/${key}">${isi}</a>`}</li>` }).join("")}</ol>
        ${Q.ok ? `<a class="rb-kuis ok" href="#/latihan/kuis/b${i}">${IC.play}<span>Kerjakan Kuis Bab ${i + 1}</span></a>` : `<p class="rb-kuis">${IC.lock}<span>Kuis Bab ${i + 1} terbuka setelah ${sisa} pelajaran lagi</span></p>`}</section>` }).join("")}</div></div>`;
  }
  function render() {
    const sec = $('[data-v="home"] .hero'); if (!sec) return;
    document.body.classList.add("dash");
    let W = $(".rb-dunia", sec), L = $("#rb-list"), V = $("#rb-video");
    if (!W) {
      $(".hg", sec).hidden = true;
      sec.insertAdjacentHTML("beforeend", `<div class="rb-dunia"><canvas class="rb-cv" aria-hidden="true"></canvas><div class="rb-sapa"></div><div class="rb-lap"></div><button type="button" class="rb-turun">Lihat sebagai daftar${IC.down}</button></div>`); W = $(".rb-dunia", sec);
      $(".rb-turun", W).onclick = () => { const h = $("#rb-daftar"); h.setAttribute("tabindex", "-1"); GLGERAK.gulir(h.getBoundingClientRect().top + scrollY - 72); h.focus({ preventScroll: true }) };
      sec.insertAdjacentHTML("afterend", `<section id="rb-list" aria-labelledby="rb-daftar"></section><section id="rb-video"><div class="wrap"><div><h2>Kenalan dulu dengan GrowthLab</h2><p>Video singkat tentang isi dan cara belajarnya. Tidak ada narasi, jadi bisa ditonton tanpa suara.</p><a class="tx" href="#/petunjuk">Buka Bantuan${IC.arrow}</a></div></div></section>`);
      L = $("#rb-list"); V = $("#rb-video"); $(".wrap", V).append($("#hero-art"));
    }
    $(".rb-sapa", W).innerHTML = sapa(); L.innerHTML = daftar(); window.RB && RB.pita(L);
    GLPETA.pasang(W); const hg = $("#hgreet"); if (hg) hg.remove();
  }
  return { render };
})();
addEventListener("DOMContentLoaded", () => { if (document.body.dataset.view === "home") GLDASH.render() });
