/* Tiga ruang 3D GrowthLab: kafe (System Thinking), rapat (Emotional and Social Awareness), percakapan (Communicate with Empathy).
   Tiap fungsi mengembalikan {grup, titik, kamera, atur}:
     titik[id] = {bahan, p: [x,y,z] pangkal panah, j: [x,y,z] tempat label}. Benda dengan userData.id bisa dipilih.
     atur(data, gerak) menerapkan keadaan simulasi dari js/56-tiga-data.js. */
window.GL3DADEGAN = (() => {
  /* benda yang muncul atau hilang dengan membesar dari nol */
  const muncul = (o, v, gerak) => { if (o.ada === v) return; o.ada = v; const d = o.scale.x; o.visible = true; gerak(300, t => { const s = d + ((v ? 1 : .001) - d) * t; o.scale.setScalar(s); if (t === 1) o.visible = v }, o) };
  const sembunyi = o => { o.ada = false; o.visible = false; o.scale.setScalar(.001); return o };

  function kafe(K) {
    const { T, rakit, letak, orang } = K, grup = new T.Group(), titik = {}, dasar = K.bahan(), R = rakit();
    K.ruang(R, 11, 8.4, { h: 2.9 });
    R.kotak(2.7, 1.25, .06, "putih", 1.9, 1.35, -4.16).kotak(2.54, 1.1, .08, "#8fd3ff", 1.9, 1.42, -4.15).kotak(.06, 1.1, .1, "putih", 1.9, 1.42, -4.14);   /* jendela */
    [-1.4, -.2, 1].forEach(x => R.kotak(.03, .5, .03, "tinta", x * 1.5 + 2.2, 2.45, -2.1).kubah(.24, "kuning", x * 1.5 + 2.2, 2.26, -2.1, [1, .9, 1]));       /* lampu gantung */
    R.kotak(5, .05, .05, "tinta", 2.2, 2.95, -2.1);
    K.tanaman(R, 4.95, -3.6, 1.35); K.tanaman(R, -4.95, 3.55, 1.2);
    R.tabung(.62, .62, .07, "putih", 4.35, .76, .2).tabung(.06, .06, .76, "tinta", 4.35, 0, .2).tabung(.32, .34, .05, "tinta", 4.35, 0, .2); K.kursi(R, 4.35, -.75, 0, "toska"); K.kursi(R, 5, .95, -2.5, "toska");   /* meja tamu */
    grup.add(R.jadi(dasar));

    const bagian = (id, p, j) => { const g = new T.Group(), b = K.bahan(); g.userData.id = id; grup.add(g); titik[id] = { bahan: b, p, j }; return [g, b] };

    /* 1. pesanan daring: layar pesanan di dinding kiri, meja ambil, dan pengantar */
    const [gd, bd] = bagian("daring", [-4.9, 1.6, .7], [-5.2, 2.75, .8]);
    gd.add(rakit().kotak(.12, 1.55, 2.3, "tinta", -5.42, 1.05, .8).kotak(.04, 1.36, 2.1, "#e9efff", -5.35, 1.14, .8).kotak(.05, .16, 2.1, "biru", -5.34, 2.34, .8).kotak(.75, .8, 2.2, "kayu", -5, 0, .8).kotak(.85, .07, 2.3, "putih", -5, .8, .8).jadi(bd));
    const kartu = Array.from({ length: 6 }, (_, i) => { const c = letak(rakit().kotak(.05, .46, .54, i % 2 ? "kuning" : "oranye").kotak(.06, .05, .36, "putih", .005, .3, 0).kotak(.06, .05, .26, "putih", .005, .18, .05).jadi(bd), -5.32, 1.78 - (i / 3 | 0) * .56, .13 + i % 3 * .66); gd.add(c); return sembunyi(c) });
    const batas = letak(rakit().kotak(.07, .3, 2, "oranye").kotak(.08, .07, 1.5, "putih", .004, .115, 0).jadi(bd), -5.29, 1.62, .8); gd.add(sembunyi(batas));
    const kantong = Array.from({ length: 4 }, (_, i) => { const c = letak(rakit().kotak(.3, .38, .24, "kayu").kotak(.14, .12, .25, "putih", 0, .12, 0).jadi(bd), -4.95, .87, .1 + i * .46); gd.add(c); return sembunyi(c) });
    const kurir = letak(orang(bd, { baju: "toska", celana: "tinta", gaya: "topi", topi: "toska", kulit: "kulit2", lengan: true }), -3.85, 0, 1.75, -1.9); kurir.add(letak(rakit().kotak(.5, .52, .3, "oranye").kotak(.51, .08, .31, "putih", 0, .24, 0).jadi(bd), 0, .72, -.38)); gd.add(kurir);

    /* 2. kasir */
    const [gk, bk] = bagian("kasir", [-.9, 1.15, 1], [-2.15, 1.75, 1.1]);
    gk.add(rakit().kotak(2, .95, .75, "biru", -.9, 0, 1.15).kotak(2.12, .08, .87, "putih", -.9, .95, 1.15).kotak(.06, .6, .5, "kuning", -.9, .18, 1.54, [0, Math.PI / 2, 0]).kotak(.5, .1, .38, "tinta", -1.15, 1.03, 1.15).kotak(.46, .32, .05, "tinta", -1.15, 1.13, 1.05, [-.3, 0, 0]).tabung(.12, .1, .2, "toska", -.25, 1.03, 1.2).jadi(bk));
    gk.add(letak(orang(bk, { baju: "putih", celemek: "biru", rambut: "#5a3427", gaya: "panjang", sikap: "kerja" }), -1.15, 0, .3, 0));
    const kasir2 = letak(new T.Group(), 0, 0, 0); kasir2.add(letak(orang(bk, { baju: "putih", celemek: "biru", rambut: "tinta", kulit: "kulit3", sikap: "kerja" }), -.35, 0, .3, 0)); gk.add(sembunyi(kasir2));

    /* 3. dapur */
    const [gp, bp] = bagian("dapur", [-3.2, 1.2, -2.6], [-3.3, 2.75, -3.2]);
    gp.add(rakit().kotak(.95, 1.95, .85, "putih", -4.85, 0, -3.65).kotak(.05, .7, .06, "abu", -4.5, .9, -3.2).kotak(.96, .03, .86, "abu", -4.85, .72, -3.65)   /* kulkas */
      .kotak(2.6, .88, .8, "toska", -3, 0, -3.7).kotak(2.7, .08, .88, "putih", -3, .88, -3.7).kotak(.85, .5, .04, "tinta", -3.6, .2, -3.28)                        /* meja dan oven */
      .tabung(.2, .2, .04, "tinta", -3.85, .96, -3.8).tabung(.2, .2, .04, "tinta", -3.35, .96, -3.8).tabung(.19, .17, .24, "oranye", -3.35, 1, -3.8).kotak(.3, .04, .05, "tinta", -3.06, 1.12, -3.8)
      .kotak(1.2, .3, .6, "abu", -3.6, 2.2, -3.85).kotak(.4, .5, .35, "abu", -3.6, 2.4, -3.95).kotak(1.2, .06, .35, "kayu", -2.2, 1.75, -4).tabung(.09, .09, .22, "kuning", -2.55, 1.81, -4).tabung(.09, .09, .22, "oranye", -2.25, 1.81, -4).tabung(.09, .09, .22, "daun", -1.95, 1.81, -4).jadi(bp));
    const koki = letak(orang(bp, { baju: "putih", celemek: "toska", gaya: "topi", topi: "putih", kulit: "kulit3" }), -2.7, 0, -2.75, .35); gp.add(koki);
    const bahan = letak(rakit().kotak(1, .06, .45, "kayu").tabung(.12, .1, .2, "oranye", -.33, .06, 0).tabung(.12, .1, .2, "daun", 0, .06, 0).tabung(.12, .1, .2, "kuning", .33, .06, 0).jadi(bp), -2.25, .96, -3.55); gp.add(sembunyi(bahan));

    /* 4. barista */
    const [gb, bb] = bagian("barista", [1.7, 1.45, -1.9], [1.9, 2.85, -2.3]);
    gb.add(rakit().kotak(3.4, .95, .75, "ungu", 1.9, 0, -1.35).kotak(3.52, .08, .87, "putih", 1.9, .95, -1.35).kotak(.04, .5, .06, "kuning", 1.9, .22, -.96, [0, 0, Math.PI / 2])
      .kotak(.95, .55, .5, "#d7dcf0", 2.85, 1.03, -1.4).kotak(1, .1, .55, "tinta", 2.85, 1.56, -1.4).kotak(.7, .05, .2, "tinta", 2.85, 1.08, -1.1).tabung(.05, .05, .14, "tinta", 2.65, 1.22, -1.12).tabung(.05, .05, .14, "tinta", 3.05, 1.22, -1.12)
      .tabung(.14, .1, .3, "tinta", 2.1, 1.03, -1.45).tabung(.16, .13, .2, "kayutua", 2.1, 1.33, -1.45).kotak(1.7, .04, .05, "tinta", 1.05, 1.86, -1.62).kotak(.04, .85, .04, "tinta", .24, 1.03, -1.62).kotak(.04, .85, .04, "tinta", 1.86, 1.03, -1.62).jadi(bb));
    const barista = letak(orang(bb, { baju: "#efe7ff", celemek: "ungu", rambut: "#33203a", gaya: "cepol", sikap: "kerja" }), 1.35, 0, -2.25, .12); gb.add(barista);
    const tiket = Array.from({ length: 7 }, (_, i) => { const c = letak(rakit().kotak(.17, .3, .02, i % 3 ? "putih" : "kuning", 0, -.3, 0).kotak(.11, .02, .025, "abu", 0, -.14, .002).kotak(.11, .02, .025, "abu", 0, -.2, .002).jadi(bb), .37 + i * .225, 1.86, -1.57); gb.add(c); return sembunyi(c) });
    const cangkir = Array.from({ length: 3 }, (_, i) => { const c = letak(rakit().tabung(.09, .07, .17, "putih").tabung(.08, .08, .02, "kayutua", 0, .16, 0).jadi(bb), .45 + i * .3, 1.03, -1.15); gb.add(c); return sembunyi(c) });
    const salah = Array.from({ length: 4 }, (_, i) => { const c = letak(rakit().tabung(.1, .08, .2, "oranye", 0, 0, 0, [0, 0, i % 2 ? 1.5 : 0]).tabung(.09, .09, .02, "kayutua", 0, .19, 0).jadi(bb), 3.95 + (i % 2) * .26, .05 + 0, -1.75 + (i / 2 | 0) * .34); gb.add(c); return sembunyi(c) });
    const bak = letak(rakit().kotak(.75, .06, .85, "abu", 4.08, 0, -1.58).jadi(bb), 0, 0, 0); gb.add(bak);

    /* 5. antrean, dan jam dinding di atasnya sebagai penunjuk pola waktu */
    const [ga, ba] = bagian("antre", [1.4, 1.3, 2.6], [1.7, .1, 3.75]);
    ga.add(rakit().kotak(6.4, .012, .1, "kuning", 2.1, .001, 3.2).kotak(6.4, .012, .1, "kuning", 2.1, .001, 1.95).jadi(ba));
    const ORG = [["oranye", "tinta", "", "kulit"], ["kuning", "#5a3427", "hijab", "kulit3"], ["toska", "tinta", "cepol", "kulit2"], ["birumuda", "#33203a", "", "kulit"], ["ungu", "kuning", "hijab", "kulit3"], ["putih", "tinta", "panjang", "kulit"]];
    const tamu = ORG.map(([baju, rambut, gaya, kulit], i) => { const g = letak(new T.Group(), -.75 + i * 1.02, 0, 2.58, 0), o = letak(orang(ba, { baju, rambut, gaya, kulit, celana: i % 2 ? "#3a4a9c" : "tinta" }), 0, 0, 0, i ? -Math.PI / 2 + .35 : Math.PI); g.add(o); g.orang = o; ga.add(g); return i ? sembunyi(g) : (g.ada = true, g) });
    const jam = letak(new T.Group(), -.35, 2.15, -4.12), bj = dasar; jam.add(rakit().tabung(.42, .42, .08, "tinta", 0, -.04, 0, [Math.PI / 2, 0, 0], 24).tabung(.36, .36, .09, "putih", 0, -.045, .01, [Math.PI / 2, 0, 0], 24).kotak(.04, .07, .02, "tinta", 0, .24, .06).kotak(.04, .07, .02, "tinta", 0, -.31, .06).kotak(.07, .04, .02, "tinta", .27, -.02, .06).kotak(.07, .04, .02, "tinta", -.27, -.02, .06).jadi(bj));
    const jarum = [[.05, .2, "tinta"], [.035, .29, "oranye"]].map(([w, h, c]) => { const m = rakit().kotak(w, h, .02, c).jadi(bj); m.position.z = .075; jam.add(m); return m }); grup.add(jam);

    let menit = -1;
    const atur = (d, gerak) => {
      const n = (L, v) => L.forEach((o, i) => muncul(o, i < v, gerak));
      n(kartu, d.daring ?? 1); n(kantong, d.daring > 3 ? 4 : 1); n(tiket, d.tiket ?? 2); n(salah, d.salah ?? 0); n(cangkir, d.cangkir ?? 2); muncul(batas, !!d.batas, gerak); muncul(bahan, !!d.bahan, gerak); muncul(kasir2, !!d.kasir2, gerak);
      const a = d.antre ?? 2; tamu.forEach((o, i) => { if (i) muncul(o, i < a, gerak); o.orang.sikap(d.keluh && (i === 1 || i === 3) ? "lambai" : d.keluh && i === 2 ? "silang" : "biasa", gerak) });
      barista.sikap(d.sibuk ? "kewalahan" : "kerja", gerak); koki.sikap(d.bahan || d.masak ? "kerja" : "biasa", gerak); kurir.sikap(d.daring > 3 ? "tunjuk" : "biasa", gerak);
      const m = d.jam ?? 600; if (m !== menit) { const p = menit < 0 ? m : menit; menit = m; gerak(600, t => { const x = p + (m - p) * t; jarum[0].rotation.z = -x / 720 * Math.PI * 2; jarum[1].rotation.z = -x / 60 * Math.PI * 2 }, jam) }
    };
    return { grup, titik, atur, kamera: { t: [.1, .35, -.1], r: 22.5, az: .5, el: .56, a0: -.12, a1: 1.3 } };
  }

  function rapat(K) {
    const { T, rakit, letak, orang } = K, grup = new T.Group(), titik = {}, dasar = K.bahan(), R = rakit();
    K.ruang(R, 8.6, 7, { h: 2.8, dinding: "#cfe9e4", dinding2: "#def2ee", lantai: "#f3ead9", nat: "#e3d6bd" });
    R.kotak(2.9, 1.5, .08, "tinta", -.3, .95, -3.44).kotak(2.74, 1.34, .1, "putih", -.3, 1.03, -3.43);                                          /* papan */
    [[-1.25, .5, "toska"], [-.8, .78, "toska"], [-.35, .62, "toska"], [.1, .36, "oranye"]].forEach(([x, h, c]) => R.kotak(.28, h, .04, c, x, 1.2, -3.36)); R.kotak(1.75, .03, .04, "tinta", -.58, 1.18, -3.36).kotak(.5, .05, .04, "abu", .72, 1.95, -3.36).kotak(.5, .05, .04, "abu", .72, 1.75, -3.36).kotak(.34, .05, .04, "abu", .64, 1.55, -3.36);
    R.kotak(.06, 1.2, 1.7, "putih", -4.24, 1.15, .6).kotak(.07, 1.06, 1.56, "#8fd3ff", -4.23, 1.22, .6).kotak(.08, 1.06, .06, "putih", -4.22, 1.22, .6);
    R.tabung(.3, .3, .06, "tinta", 2.6, 2.05, -3.4, [Math.PI / 2, 0, 0], 20).tabung(.25, .25, .07, "putih", 2.6, 2.05, -3.39, [Math.PI / 2, 0, 0], 20).kotak(.03, .17, .02, "tinta", 2.6, 2.08, -3.34).kotak(.13, .03, .02, "oranye", 2.65, 2.07, -3.34);
    K.tanaman(R, 3.7, -2.9, 1.4); K.tanaman(R, -3.7, 2.9, 1.1);
    R.kotak(3.6, .1, 1.9, "kayu", 0, .74, .2).kotak(.18, .74, 1.2, "kayutua", -1.3, 0, .2).kotak(.18, .74, 1.2, "kayutua", 1.3, 0, .2);          /* meja */
    R.kotak(.42, .02, .55, "putih", -.35, .84, .72).kotak(.42, .02, .55, "putih", 1.15, .84, .1, [0, 1.4, 0]).tabung(.08, .07, .16, "oranye", -.95, .84, -.1).tabung(.08, .07, .16, "toska", .6, .84, -.35).tabung(.08, .07, .16, "kuning", .1, .84, .75);
    K.laptop(R, .1, .84, -.3, Math.PI); K.kursi(R, -2.35, .2, Math.PI / 2); K.kursi(R, 2.35, .2, -Math.PI / 2); K.kursi(R, .75, 1.75, Math.PI); K.kursi(R, -.75, 1.75, Math.PI, "biru");
    grup.add(R.jadi(dasar));
    const org = {}, P = { rani: [[-2.15, 0, -2.45, .55], { baju: "oranye", rambut: "#5a2f63", gaya: "hijab", sikap: "tunjuk", kartu: true }, [-2.15, 1.35, -2.35], [-2.15, 2.25, -2.45]], dimas: [[-2.35, 0, .2, Math.PI / 2], { duduk: true, baju: "biru", rambut: "tinta", kulit: "kulit2", sikap: "silang", lengan: true }, [-2.15, 1.35, .2], [-2.4, 2.05, .2]], sari: [[.75, 0, 1.75, Math.PI], { duduk: true, baju: "kuning", rambut: "#5a3427", gaya: "panjang", sikap: "tunduk" }, [.75, 1.35, 1.6], [.55, .1, 2.75]], yoga: [[2.35, 0, .2, -Math.PI / 2], { duduk: true, baju: "toska", rambut: "#33203a", kulit: "kulit3", sikap: "condong" }, [2.15, 1.4, .2], [2.4, 2.1, .2]] };
    for (const id in P) { const [[x, y, z, r], o, p, j] = P[id], b = K.bahan(), g = letak(orang(b, o), x, y, z, r); g.userData.id = id; org[id] = [g, o.sikap]; grup.add(g); titik[id] = { bahan: b, p, j } }
    return { grup, titik, kamera: { t: [.1, .45, 0], r: 18.6, az: .42, el: .6, a0: -.35, a1: 1.25 }, atur: (d, gerak) => { for (const id in org) org[id][0].sikap(d[id] || org[id][1], gerak) } };
  }

  function percakapan(K) {
    const { T, rakit, letak, orang } = K, grup = new T.Group(), titik = {}, dasar = K.bahan(), R = rakit();
    K.ruang(R, 7, 5.6, { h: 2.7, dinding: "#ffe3b8", dinding2: "#ffecce", lantai: "#eef1fb", nat: "#dbe1f5" });
    R.kotak(2, 1.2, .06, "putih", -1.5, 1.1, -2.75).kotak(1.86, 1.06, .08, "#ffb98a", -1.5, 1.17, -2.74).tabung(.24, .24, .04, "kuning", -1.05, 1.35, -2.7, [Math.PI / 2, 0, 0], 20).kotak(.06, 1.06, .1, "putih", -1.5, 1.17, -2.73);   /* jendela sore */
    R.kotak(1, .95, .05, "putih", 1.5, 1.35, -2.75).kotak(1, .2, .07, "oranye", 1.5, 2.12, -2.75); for (let i = 0; i < 12; i++) R.kotak(.14, .12, .03, i === 7 ? "oranye" : "birumuda", 1.16 + i % 4 * .225, 1.86 - (i / 4 | 0) * .2, -2.72);          /* kalender, satu tanggal ditandai */
    R.kotak(.45, 1.7, 1.6, "kayu", -3.1, 0, -1.6); [.3, .8, 1.3].forEach((y, k) => { R.kotak(.02, .4, 1.4, "krem", -2.87, y, -1.6); [0, 1, 2, 3, 4].forEach(i => R.kotak(.2, .3 - (i + k) % 3 * .04, .12, ["biru", "kuning", "toska", "ungu", "oranye"][(i + k) % 5], -2.82, y + .01, -2.1 + i * .2)) });
    K.tanaman(R, 2.95, -2.2, 1.3);
    R.kotak(2.9, .09, 1.15, "kayu", 0, .74, -.35).kotak(.1, .74, 1, "kayutua", -1.3, 0, -.35).kotak(.1, .74, 1, "kayutua", 1.3, 0, -.35); K.laptop(R, .72, .83, -.35, Math.PI / 2 + .5); R.kotak(.36, .16, .48, "putih", 0, .83, -.6).kotak(.37, .02, .49, "oranye", 0, .99, -.6).tabung(.08, .07, .16, "kuning", .1, .83, .02).tabung(.08, .07, .16, "toska", -1.1, .83, -.7);
    K.kursi(R, -1.75, .45, 1.35, "biru"); K.kursi(R, 1.75, .45, -1.35, "ungu"); grup.add(R.jadi(dasar));
    const buat = (id, x, z, r, o, j) => { const b = K.bahan(), g = letak(orang(b, { duduk: true, ...o }), x, 0, z, r); g.userData.id = id; grup.add(g); titik[id] = { bahan: b, p: [x, 1.3, z], j }; return g };
    const kamu = buat("kamu", -1.75, .45, 1.35, { baju: "kuning", rambut: "#5a3427", gaya: "cepol", kartu: true }, [-1.8, 2.05, .45]), fajar = buat("fajar", 1.75, .45, -1.35, { baju: "toska", rambut: "tinta", kulit: "kulit3", lengan: true, sikap: "tunduk" }, [1.8, 2.05, .45]);
    const ponsel = letak(rakit().kotak(.13, .02, .24, "tinta").kotak(.11, .022, .2, "birumuda", 0, .001, 0).jadi(titik.kamu.bahan), -.78, .83, -.1, .4); grup.add(ponsel);
    return { grup, titik, kamera: { t: [-.1, .7, 0], r: 15, az: .22, el: .42, a0: -.45, a1: .95 }, atur: (d, gerak) => { kamu.sikap(d.kamu || "biasa", gerak); fajar.sikap(d.fajar || "tunduk", gerak) } };
  }
  return { kafe, rapat, percakapan };
})();
